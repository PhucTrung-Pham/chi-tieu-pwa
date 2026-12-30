(function () {
  'use strict';

  // ==================== CONSTANTS & STORAGE KEYS ====================
  const STORAGE_KEYS = {
    API_URL: 'chi_tieu_api_url',
    LEGACY_API_PIN: 'chi_tieu_api_pin',
    PIN_VERIFIER: 'chi_tieu_pin_verifier',
    CACHE: 'chi_tieu_state_cache',
    APP_COLOR: 'chi_tieu_app_color',
    DARK_MODE: 'chi_tieu_dark_mode',
    RECENT_COLORS: 'chi_tieu_recent_colors',
    DASHBOARD_ORDER: 'chi_tieu_dashboard_order',
    BUDGET_PLAN: 'chi_tieu_budget_plan',
    BACKEND_MODE: 'chi_tieu_backend_mode',
    FB_CONFIG: 'chi_tieu_fb_config',
    FB_BOOK_ID: 'chi_tieu_fb_book_id',
    FB_REMEMBER: 'chi_tieu_fb_remember',
    SHEETS_REMEMBER: 'chi_tieu_sheets_remember',
    SHEETS_SAVED_PIN: 'chi_tieu_sheets_saved_pin',
    FAILED_TX: 'chi_tieu_failed_tx'
  };

  const DASHBOARD_WIDGETS = [
    {
      id: 'daily_highlights',
      title: 'Ngày nổi bật',
      desc: 'Chi/Thu nhiều & ít nhất',
      previewSvg:
        '<svg viewBox="0 0 120 48"><rect x="4" y="4" width="53" height="18" rx="4" fill="#fee2e2"/><rect x="4" y="4" width="4" height="18" rx="2" fill="#dc2626"/><rect x="12" y="9" width="26" height="4" rx="2" fill="#991b1b"/><rect x="12" y="15" width="18" height="3" rx="1.5" fill="#f87171"/><rect x="63" y="4" width="53" height="18" rx="4" fill="#ffedd5"/><rect x="63" y="4" width="4" height="18" rx="2" fill="#fb923c"/><rect x="71" y="9" width="24" height="4" rx="2" fill="#9a3412"/><rect x="4" y="26" width="53" height="18" rx="4" fill="#d1fae5"/><rect x="4" y="26" width="4" height="18" rx="2" fill="#059669"/><rect x="12" y="31" width="28" height="4" rx="2" fill="#065f46"/><rect x="63" y="26" width="53" height="18" rx="4" fill="#e0f2fe"/><rect x="63" y="26" width="4" height="18" rx="2" fill="#38bdf8"/><rect x="71" y="31" width="22" height="4" rx="2" fill="#0369a1"/></svg>'
    },
    {
      id: 'daily_chart',
      title: 'Biểu đồ theo ngày',
      desc: 'Cột 1→31 & lịch nhiệt',
      previewSvg:
        '<svg viewBox="0 0 120 48"><line x1="6" y1="42" x2="114" y2="42" stroke="#cbd5e1" stroke-width="1.5"/><rect x="10" y="26" width="7" height="16" rx="2" fill="#dc2626"/><rect x="22" y="16" width="7" height="26" rx="2" fill="#059669"/><rect x="34" y="22" width="7" height="20" rx="2" fill="#dc2626"/><rect x="46" y="10" width="7" height="32" rx="2" fill="#dc2626"/><rect x="58" y="30" width="7" height="12" rx="2" fill="#059669"/><rect x="70" y="18" width="7" height="24" rx="2" fill="#dc2626"/><rect x="82" y="24" width="7" height="18" rx="2" fill="#dc2626"/><rect x="94" y="8" width="7" height="34" rx="2" fill="#059669"/><rect x="106" y="28" width="7" height="14" rx="2" fill="#dc2626"/></svg>'
    },
    {
      id: 'category_donut',
      title: 'Biểu đồ tròn danh mục',
      desc: 'Donut & tỷ trọng Chi/Thu',
      previewSvg:
        '<svg viewBox="0 0 120 48"><circle cx="30" cy="24" r="16" fill="none" stroke="#dc2626" stroke-width="7" stroke-dasharray="36 100" transform="rotate(-90 30 24)"/><circle cx="30" cy="24" r="16" fill="none" stroke="#2563eb" stroke-width="7" stroke-dasharray="28 100" stroke-dashoffset="-36" transform="rotate(-90 30 24)"/><circle cx="30" cy="24" r="16" fill="none" stroke="#059669" stroke-width="7" stroke-dasharray="22 100" stroke-dashoffset="-64" transform="rotate(-90 30 24)"/><circle cx="30" cy="24" r="16" fill="none" stroke="#d97706" stroke-width="7" stroke-dasharray="15 100" stroke-dashoffset="-86" transform="rotate(-90 30 24)"/><rect x="58" y="10" width="54" height="5" rx="2.5" fill="#dc2626" opacity="0.85"/><rect x="58" y="21" width="42" height="5" rx="2.5" fill="#2563eb" opacity="0.85"/><rect x="58" y="32" width="32" height="5" rx="2.5" fill="#059669" opacity="0.85"/></svg>'
    },
    {
      id: 'trend_6m',
      title: 'Xu hướng 6 tháng',
      desc: 'So sánh Thu vs Chi',
      previewSvg:
        '<svg viewBox="0 0 120 48"><line x1="6" y1="42" x2="114" y2="42" stroke="#cbd5e1" stroke-width="1.5"/><rect x="10" y="14" width="6" height="28" rx="1.5" fill="#059669"/><rect x="17" y="24" width="6" height="18" rx="1.5" fill="#dc2626"/><rect x="31" y="18" width="6" height="24" rx="1.5" fill="#059669"/><rect x="38" y="20" width="6" height="22" rx="1.5" fill="#dc2626"/><rect x="52" y="10" width="6" height="32" rx="1.5" fill="#059669"/><rect x="59" y="22" width="6" height="20" rx="1.5" fill="#dc2626"/><rect x="73" y="16" width="6" height="26" rx="1.5" fill="#059669"/><rect x="80" y="14" width="6" height="28" rx="1.5" fill="#dc2626"/><rect x="94" y="12" width="6" height="30" rx="1.5" fill="#059669"/><rect x="101" y="26" width="6" height="16" rx="1.5" fill="#dc2626"/></svg>'
    },
    {
      id: 'member_compare',
      title: 'So sánh thành viên',
      desc: 'Thu / Chi từng người',
      previewSvg:
        '<svg viewBox="0 0 120 48"><circle cx="14" cy="14" r="6" fill="#1e3a5f"/><rect x="26" y="9" width="76" height="4.5" rx="2.2" fill="#059669"/><rect x="26" y="16" width="54" height="4.5" rx="2.2" fill="#dc2626"/><circle cx="14" cy="34" r="6" fill="#e11d48"/><rect x="26" y="29" width="62" height="4.5" rx="2.2" fill="#059669"/><rect x="26" y="36" width="44" height="4.5" rx="2.2" fill="#dc2626"/></svg>'
    },
    {
      id: 'payment_mix',
      title: 'Cơ cấu kênh chi tiêu',
      desc: 'Tiền mặt vs Trả sau',
      previewSvg:
        '<svg viewBox="0 0 120 48"><rect x="8" y="10" width="54" height="12" rx="4" fill="#059669"/><rect x="64" y="10" width="26" height="12" rx="4" fill="#ea580c"/><rect x="92" y="10" width="20" height="12" rx="4" fill="#4f46e5"/><circle cx="14" cy="34" r="4" fill="#059669"/><rect x="22" y="31.5" width="24" height="5" rx="2.5" fill="#94a3b8"/><circle cx="56" cy="34" r="4" fill="#ea580c"/><rect x="64" y="31.5" width="20" height="5" rx="2.5" fill="#94a3b8"/><circle cx="94" cy="34" r="4" fill="#4f46e5"/><rect x="102" y="31.5" width="12" height="5" rx="2.5" fill="#94a3b8"/></svg>'
    },
    {
      id: 'weekday_pattern',
      title: 'Thói quen theo Thứ',
      desc: 'T2 → CN ngày nào tiêu nhiều',
      previewSvg:
        '<svg viewBox="0 0 120 48"><line x1="6" y1="42" x2="114" y2="42" stroke="#cbd5e1" stroke-width="1.5"/><rect x="10" y="28" width="10" height="14" rx="3" fill="#0f766e"/><rect x="25" y="24" width="10" height="18" rx="3" fill="#0f766e"/><rect x="40" y="30" width="10" height="12" rx="3" fill="#0f766e"/><rect x="55" y="22" width="10" height="20" rx="3" fill="#0f766e"/><rect x="70" y="16" width="10" height="26" rx="3" fill="#0f766e"/><rect x="85" y="10" width="10" height="32" rx="3" fill="#dc2626"/><rect x="100" y="14" width="10" height="28" rx="3" fill="#f59e0b"/></svg>'
    },
    {
      id: 'top_expenses',
      title: 'Tốc độ chi & Top 5',
      desc: 'TB/ngày, tiết kiệm & top chi',
      previewSvg:
        '<svg viewBox="0 0 120 48"><rect x="6" y="4" width="33" height="14" rx="4" fill="#e2e8f0"/><rect x="43" y="4" width="33" height="14" rx="4" fill="#e2e8f0"/><rect x="80" y="4" width="34" height="14" rx="4" fill="#d1fae5"/><circle cx="14" cy="28" r="4.5" fill="#dc2626"/><rect x="23" y="25.5" width="60" height="5" rx="2.5" fill="#94a3b8"/><rect x="92" y="25.5" width="22" height="5" rx="2.5" fill="#dc2626"/><circle cx="14" cy="40" r="4.5" fill="#ea580c"/><rect x="23" y="37.5" width="48" height="5" rx="2.5" fill="#94a3b8"/><rect x="92" y="37.5" width="22" height="5" rx="2.5" fill="#ea580c"/></svg>'
    },
    {
      id: 'future_forecast',
      title: 'Phân tích tương lai',
      desc: 'Dự thu vs sức chi 6 tháng tới',
      previewSvg:
        '<svg viewBox="0 0 120 48"><line x1="6" y1="42" x2="114" y2="42" stroke="#cbd5e1" stroke-width="1.5"/><rect x="10" y="14" width="7" height="28" rx="1.5" fill="#059669"/><rect x="18" y="20" width="7" height="22" rx="1.5" fill="#dc2626"/><rect x="18" y="15" width="7" height="6" rx="1" fill="#f59e0b"/><rect x="36" y="14" width="7" height="28" rx="1.5" fill="#059669"/><rect x="44" y="22" width="7" height="20" rx="1.5" fill="#dc2626"/><rect x="62" y="14" width="7" height="28" rx="1.5" fill="#059669"/><rect x="70" y="18" width="7" height="24" rx="1.5" fill="#dc2626"/><rect x="70" y="11" width="7" height="8" rx="1" fill="#f59e0b"/><rect x="88" y="14" width="7" height="28" rx="1.5" fill="#059669"/><rect x="96" y="24" width="7" height="18" rx="1.5" fill="#dc2626"/><polyline points="14,12 40,10 66,8 92,5" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="3,2"/></svg>'
    },
    {
      id: 'year_overview',
      title: 'Tổng cả năm',
      desc: '12 tháng, từng khoản & khoản lạ',
      previewSvg:
        '<svg viewBox="0 0 120 48"><rect x="6" y="4" width="108" height="11" rx="3" fill="#1e3a5f"/><rect x="11" y="7.5" width="26" height="4" rx="2" fill="#e2e8f0"/><rect x="84" y="7.5" width="25" height="4" rx="2" fill="#fca5a5"/><rect x="6" y="19" width="108" height="7" rx="2" fill="#e2e8f0"/><rect x="11" y="21" width="22" height="3" rx="1.5" fill="#64748b"/><rect x="88" y="21" width="21" height="3" rx="1.5" fill="#dc2626"/><rect x="6" y="29" width="108" height="7" rx="2" fill="#e2e8f0"/><rect x="11" y="31" width="22" height="3" rx="1.5" fill="#64748b"/><rect x="80" y="31" width="29" height="3" rx="1.5" fill="#dc2626"/><rect x="6" y="39" width="108" height="7" rx="2" fill="#e2e8f0"/><rect x="11" y="41" width="22" height="3" rx="1.5" fill="#64748b"/><rect x="92" y="41" width="17" height="3" rx="1.5" fill="#059669"/></svg>'
    }
  ];

  const FALLBACK_COLORS = [
    '#1e3a5f',
    '#e11d48',
    '#0f766e',
    '#2563eb',
    '#7c3aed',
    '#d97706',
    '#059669',
    '#0891b2'
  ];

  const TAB_TITLES = {
    entry: 'Nhập giao dịch',
    overview: 'Tổng quan',
    deferred: 'Trả sau & Dự báo',
    goals: 'Hũ & Nợ',
    settings: 'Cài đặt'
  };

  const DEFAULT_DATA = {
    transactions: [],
    categories: [],
    channels: [
      {
        id: 'ch_cash',
        name: 'Tiền mặt / CK',
        kind: 'cash',
        owner: 'shared',
        creditLimit: 0,
        cutoffDay: 0,
        dueMonthOffset: 0,
        defaultRate1m: 0,
        defaultRateMulti: 0
      },
      {
        id: 'ch_spay',
        name: 'SPayLater',
        kind: 'spaylater',
        owner: 'shared',
        creditLimit: 10000000,
        cutoffDay: 24,
        dueMonthOffset: 1,
        defaultRate1m: 0,
        defaultRateMulti: 0.0295
      },
      {
        id: 'ch_card',
        name: 'Thẻ tín dụng',
        kind: 'credit_card',
        owner: 'shared',
        creditLimit: 30000000,
        cutoffDay: 20,
        dueMonthOffset: 1,
        defaultRate1m: 0,
        defaultRateMulti: 0
      }
    ],
    paymentMethods: [
      { id: 'pm_cash', label: 'TM / CK', channelId: 'ch_cash', installments: 1, rateMode: 'zero', customRate: 0 },
      { id: 'pm_spay_1m', label: 'SPay 1T', channelId: 'ch_spay', installments: 1, rateMode: 'default', customRate: 0 },
      { id: 'pm_card_1m', label: 'Thẻ 1T', channelId: 'ch_card', installments: 1, rateMode: 'default', customRate: 0 }
    ],
    members: [],
    jars: [],
    loans: [],
    fixedCosts: [],
    config: {
      initBalanceHusband: 0,
      initBalanceWife: 0,
      displayCurrency: 'VND',
      fixedMonthlyIncome: 0,
      fixedMonthlyExpense: 0,
      budgetWarnPct: 80,
      updatedAt: ''
    }
  };

  // ==================== APP STATE ====================
  let fbAdapter = null;
  let fbInitialized = false;
  let fbInitPromise = null;

  const state = {
    activeTab: 'entry',
    backendMode: 'sheets', // 'sheets' | 'firebase'
    pendingFbInvite: '',
    data: cloneDefaultData(),
    unlocked: false,
    sessionPin: '',
    syncing: false,
    lastSyncedAt: '',
    // Entry tab UI state
    entry: {
      editId: '',
      type: 'expense',
      owner: '',
      transferFrom: '',
      transferTo: '',
      methodId: 'pm_cash',
      categoryId: '',
      oldDebt: false
    },
    // Overview tab UI state
    overview: {
      month: getCurrentMonthStr(),
      txMode: 'day', // 'day' (default, clean fresh view each day) | 'month'
      txDate: getTodayStr(),
      lastToday: getTodayStr(),
      filterType: 'all',
      breakdownType: 'expense',
      dailyView: 'bar',
      dailyMetric: 'both',
      selectedDate: '',
      selectedDateSource: 'chart',
      reordering: false
    },
    // Deferred tab UI state
    deferred: {
      channelFilter: 'all',
      monthsCount: 3,
      forecastMonths: 6,
      expandedMonths: {}
    },
    // Goals tab UI state (Hũ tiết kiệm & Mượn nợ có kỳ hạn)
    goals: {
      view: 'jars', // 'jars' | 'loans'
      loanDir: 'all' // 'all' | 'borrow' | 'lend'
    },
    // Settings tab UI state
    settings: {
      catType: 'expense'
    }
  };

  // ==================== DOM HELPERS ====================
  const $ = (id) => document.getElementById(id);

  function cloneDefaultData() {
    return JSON.parse(JSON.stringify(DEFAULT_DATA));
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // ==================== PURE STRING DATE & MONTH HELPERS ====================
  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function getTodayStr() {
    const d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  // Local time, not UTC: early on the 1st, UTC is still in the previous month
  function getNowStr() {
    const d = new Date();
    return getTodayStr() + 'T' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
  }

  function getCurrentMonthStr() {
    return getTodayStr().slice(0, 7);
  }

  function addDaysYMD(ymdStr, offset) {
    if (!ymdStr || !/^\d{4}-\d{2}-\d{2}$/.test(ymdStr)) return getTodayStr();
    const p = ymdStr.split('-');
    const d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10) + Number(offset || 0));
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
  }

  function addMonthsYM(ymStr, offset) {
    if (!ymStr || !/^\d{4}-\d{2}$/.test(ymStr)) return getCurrentMonthStr();
    const parts = ymStr.split('-');
    const y = parseInt(parts[0], 10);
    const m = parseInt(parts[1], 10) - 1;
    const total = y * 12 + m + Number(offset || 0);
    const ny = Math.floor(total / 12);
    const nm = ((total % 12) + 12) % 12 + 1;
    return ny + '-' + pad2(nm);
  }

  function monthsBetweenYM(startYM, endYM) {
    if (!startYM || !endYM) return 0;
    const s = startYM.split('-');
    const e = endYM.split('-');
    return (parseInt(e[0], 10) - parseInt(s[0], 10)) * 12 + (parseInt(e[1], 10) - parseInt(s[1], 10));
  }

  function formatMonthVN(ymStr) {
    if (!ymStr || !/^\d{4}-\d{2}$/.test(ymStr)) return ymStr || '';
    const p = ymStr.split('-');
    return 'Tháng ' + parseInt(p[1], 10) + '/' + p[0];
  }

  function formatDateVN(ymdStr) {
    if (!ymdStr || !/^\d{4}-\d{2}-\d{2}$/.test(ymdStr)) return ymdStr || '';
    const p = ymdStr.split('-');
    return p[2] + '/' + p[1] + '/' + p[0];
  }

  function getDaysInMonthYM(ymStr) {
    if (!ymStr || !/^\d{4}-\d{2}$/.test(ymStr)) return 30;
    const p = ymStr.split('-');
    return new Date(parseInt(p[0], 10), parseInt(p[1], 10), 0).getDate();
  }

  function getFirstWeekdayMon0(ymStr) {
    if (!ymStr || !/^\d{4}-\d{2}$/.test(ymStr)) return 0;
    const p = ymStr.split('-');
    const jsDay = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, 1).getDay();
    return (jsDay + 6) % 7; // Mon=0 .. Sun=6
  }

  // Compact label ONLY for narrow SVG axis ticks / tiny calendar cells
  function formatAxisTick(num) {
    const n = Math.abs(Math.round(Number(num) || 0));
    if (n === 0) return '0';
    if (n >= 1000000000) return (Math.round((n / 1000000000) * 10) / 10) + 'tỷ';
    if (n >= 1000000) return (Math.round((n / 1000000) * 10) / 10) + 'tr';
    if (n >= 1000) return Math.round(n / 1000) + 'k';
    return String(n);
  }

  // ==================== MONEY & NUMBER HELPERS ====================
  function parseVndInput(raw) {
    const digits = String(raw || '').replace(/[^\d]/g, '');
    if (!digits) return 0;
    const num = parseInt(digits, 10);
    return Number.isFinite(num) ? num : 0;
  }

  function parseSignedVndInput(raw) {
    const trimmed = String(raw || '').trim();
    const isNeg = trimmed.startsWith('-');
    const digits = trimmed.replace(/[^\d]/g, '');
    if (!digits) return 0;
    const num = parseInt(digits, 10);
    if (!Number.isFinite(num)) return 0;
    return isNeg ? -num : num;
  }

  function formatNumberDots(num) {
    const n = Math.round(Number(num) || 0);
    const sign = n < 0 ? '-' : '';
    const absStr = String(Math.abs(n));
    return sign + absStr.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function formatVnd(num) {
    const cur = (state.data.config && state.data.config.displayCurrency) || 'VND';
    const symbol = cur === 'VND' ? '₫' : cur;
    return formatNumberDots(num) + ' ' + symbol;
  }

  function parseRatePctInput(raw) {
    const cleaned = String(raw || '').replace(',', '.').replace(/[^\d.]/g, '');
    const val = parseFloat(cleaned);
    if (!Number.isFinite(val) || val < 0) return 0;
    return val;
  }

  function formatRatePct(rateDecimal) {
    const pct = (Number(rateDecimal) || 0) * 100;
    if (pct === 0) return '0';
    return String(Math.round(pct * 1000) / 1000);
  }

  function attachNumericFormatter(inputEl, allowNegative) {
    if (!inputEl) return;
    inputEl.addEventListener('input', () => {
      const raw = inputEl.value;
      if (allowNegative && raw.trim() === '-') return;
      const val = allowNegative ? parseSignedVndInput(raw) : parseVndInput(raw);
      if (val === 0 && raw.replace(/[^\d]/g, '') === '') {
        inputEl.value = '';
      } else {
        inputEl.value = formatNumberDots(val);
      }
    });
  }

  // ==================== BUSINESS LOGIC CALCULATIONS ====================
  function getMembers() {
    if (Array.isArray(state.data.members)) {
      return state.data.members.filter((m) => m && m.active !== false);
    }
    return [];
  }

  function getMemberById(id) {
    return getMembers().find((m) => m.id === id) || null;
  }

  function getMemberIndex(id) {
    const idx = getMembers().findIndex((m) => m.id === id);
    return idx >= 0 ? idx : 0;
  }

  const MEMBER_COLOR_PRESETS = [
    '#1e3a5f',
    '#e11d48',
    '#2563eb',
    '#7c3aed',
    '#0f766e',
    '#059669',
    '#0891b2',
    '#d97706',
    '#ea580c',
    '#db2777',
    '#4f46e5',
    '#64748b'
  ];

  function getMemberColor(memberOrId, fallbackIdx) {
    const m = typeof memberOrId === 'string' ? getMemberById(memberOrId) : memberOrId;
    if (m && isValidHexColor(m.color)) return m.color.toLowerCase();
    const idx = Number.isFinite(fallbackIdx) ? fallbackIdx : m ? getMemberIndex(m.id) : 0;
    return MEMBER_COLOR_PRESETS[Math.abs(idx) % MEMBER_COLOR_PRESETS.length];
  }

  // Lighten a color until it reads well as text on dark cards (contrast >= 4.5)
  function readableOnDark(hex) {
    const lum = (h) =>
      [1, 3, 5].reduce((sum, p, i) => {
        const c = parseInt(h.slice(p, p + 2), 16) / 255;
        return sum + (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)) * [0.2126, 0.7152, 0.0722][i];
      }, 0);
    const bg = lum('#25344f');
    let out = hex;
    for (let r = 0; r <= 1 && (lum(out) + 0.05) / (bg + 0.05) < 4.5; r += 0.05) out = tintHex(hex, r);
    return out;
  }

  function hexToRgba(hex, alpha) {
    if (!isValidHexColor(hex)) return 'rgba(15,118,110,' + alpha + ')';
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return 'rgba(' + r + ',' + g + ',' + b + ',' + alpha + ')';
  }

  function memberTagStyle(memberOrId, fallbackIdx) {
    const hex = getMemberColor(memberOrId, fallbackIdx);
    return 'background:' + hex + ';color:#ffffff';
  }

  function getMemberName(id) {
    const m = getMemberById(id);
    if (m) return m.name;
    return id ? String(id) : 'Chưa rõ';
  }

  function getChannelById(id) {
    return state.data.channels.find((c) => c.id === id) || null;
  }

  function getMethodById(id) {
    return state.data.paymentMethods.find((m) => m.id === id) || null;
  }

  function getCategoryById(id) {
    return state.data.categories.find((c) => c.id === id) || null;
  }

  function getDefaultCashChannel() {
    return state.data.channels.find((c) => c.kind === 'cash') || state.data.channels[0] || null;
  }

  function getDeferredChannels() {
    return state.data.channels.filter((c) => c.kind !== 'cash');
  }

  function resolveMethodRate(method, channel, installments) {
    if (!channel || channel.kind === 'cash') return 0;
    if (!method) {
      return installments <= 1 ? Number(channel.defaultRate1m) || 0 : Number(channel.defaultRateMulti) || 0;
    }
    if (method.rateMode === 'zero') return 0;
    if (method.rateMode === 'custom') return Math.max(0, Number(method.customRate) || 0);
    return installments <= 1 ? Number(channel.defaultRate1m) || 0 : Number(channel.defaultRateMulti) || 0;
  }

  function calcBillingSchedule(dateStr, amount, installments, monthlyRate, channel) {
    if (!channel || channel.kind === 'cash') {
      return {
        installments: 1,
        monthlyRate: 0,
        firstBillMonth: '',
        lastBillMonth: '',
        monthlyPayment: 0
      };
    }

    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? dateStr : getTodayStr();
    const parts = validDate.split('-');
    const baseYM = parts[0] + '-' + parts[1];
    const day = parseInt(parts[2], 10);
    const cutoff = Number(channel.cutoffDay) || 1;
    const offset = Number(channel.dueMonthOffset) || 0;

    // Boundary rule: day <= cutoffDay -> baseYM + offset; day > cutoffDay -> baseYM + offset + 1
    const firstBillMonth = addMonthsYM(baseYM, day <= cutoff ? offset : offset + 1);
    const inst = Math.max(1, Math.round(Number(installments) || 1));
    const rate = Math.max(0, Number(monthlyRate) || 0);
    const lastBillMonth = addMonthsYM(firstBillMonth, inst - 1);
    const monthlyPayment = Math.round(amount / inst + amount * rate);

    return {
      installments: inst,
      monthlyRate: rate,
      firstBillMonth,
      lastBillMonth,
      monthlyPayment
    };
  }

  function computeBalances() {
    const members = getMembers();
    const byMember = {};

    for (const m of members) {
      byMember[m.id] = Math.round(Number(m.initBalance) || 0);
    }

    const addDelta = (memberId, delta) => {
      if (!memberId) return;
      if (byMember[memberId] === undefined) byMember[memberId] = 0;
      byMember[memberId] += delta;
    };

    for (const tx of state.data.transactions) {
      const amt = Math.round(Number(tx.amount) || 0);
      if (amt <= 0) continue;

      if (tx.type === 'income') {
        addDelta(tx.owner, amt);
      } else if (tx.type === 'expense') {
        // Only pay-later purchases carry a bill month, so history stays right
        // even after the channel is deleted or its kind changes
        if (!tx.firstBillMonth) {
          addDelta(tx.owner, -amt);
        }
      } else if (tx.type === 'transfer') {
        // Internal transfer: combined total stays unchanged
        addDelta(tx.owner, -amt);
        addDelta(tx.toOwner, amt);
      } else if (tx.type === 'bill_pay') {
        addDelta(tx.owner, -amt);
      }
    }

    let total = 0;
    for (const k of Object.keys(byMember)) {
      total += byMember[k];
    }

    return {
      byMember,
      total
    };
  }

  // Bill months that had already passed when the purchase was typed in are past history:
  // treat them as paid back then, without touching today's cash
  function isPaidBeforeEntry(tx, ym) {
    const enteredYM = String(tx.createdAt || '').slice(0, 7);
    return /^\d{4}-\d{2}$/.test(enteredYM) && ym < enteredYM;
  }

  function computeChannelUnpaidDebt(channelId) {
    let totalScheduled = 0;
    let totalPaid = 0;
    let firstYM = '';

    for (const tx of state.data.transactions) {
      if (tx.channel !== channelId) continue;
      if (tx.type === 'expense' && tx.firstBillMonth) {
        const amt = Math.round(Number(tx.amount) || 0);
        const inst = Math.max(1, Number(tx.installments) || 1);
        const rate = Math.max(0, Number(tx.monthlyRate) || 0);
        const totalInterest = rate === 0 ? 0 : Math.round(amt * rate * inst);
        totalScheduled += amt + totalInterest;
        if (!firstYM || tx.firstBillMonth < firstYM) firstYM = tx.firstBillMonth;
      } else if (tx.type === 'bill_pay') {
        totalPaid += Number(tx.amount) || 0;
      }
    }

    let paidBeforeEntry = 0;
    const curYM = getCurrentMonthStr();
    for (let ym = firstYM; ym && ym < curYM; ym = addMonthsYM(ym, 12)) {
      for (const m of compute12MonthSchedule(ym, channelId)) {
        for (const g of m.groups) paidBeforeEntry += g.settled;
      }
    }

    return Math.max(0, totalScheduled - totalPaid - paidBeforeEntry);
  }

  function computeTotalDeferredDebt() {
    return getDeferredChannels().reduce((sum, ch) => sum + computeChannelUnpaidDebt(ch.id), 0);
  }

  // The part of a pay-later purchase billed in month ym, or null if none.
  // The last term absorbs rounding so all terms add up to the exact total.
  function getBillForMonth(tx, ym) {
    if (tx.type !== 'expense' || !tx.firstBillMonth || !tx.lastBillMonth) return null;
    if (ym < tx.firstBillMonth || ym > tx.lastBillMonth) return null;
    const amt = Math.round(Number(tx.amount) || 0);
    const inst = Math.max(1, Number(tx.installments) || 1);
    const rate = Math.max(0, Number(tx.monthlyRate) || 0);
    const termIndex = monthsBetweenYM(tx.firstBillMonth, ym) + 1;
    const baseMp = Number(tx.monthlyPayment) || Math.round(amt / inst + amt * rate);
    const totalExpected = amt + (rate === 0 ? 0 : Math.round(amt * rate * inst));
    const amount =
      inst > 1 && termIndex === inst ? Math.max(0, totalExpected - baseMp * (inst - 1)) : baseMp;
    return { termIndex, inst, amount };
  }

  // ==================== JARS, LOANS & FIXED COSTS HELPERS ====================
  function getJars() {
    return Array.isArray(state.data.jars) ? state.data.jars : [];
  }

  function getLoans() {
    return Array.isArray(state.data.loans) ? state.data.loans : [];
  }

  function getFixedCosts() {
    return Array.isArray(state.data.fixedCosts) ? state.data.fixedCosts : [];
  }

  function getActiveFixedCostsTotal() {
    return getFixedCosts()
      .filter((f) => f && f.active !== false)
      .reduce((sum, f) => sum + Math.max(0, Math.round(Number(f.amount) || 0)), 0);
  }

  function getEffectiveFixedMonthlyExpense(plan) {
    const fcList = getFixedCosts();
    if (fcList.length > 0) return getActiveFixedCostsTotal();
    return plan ? plan.fixedMonthlyExpense : getBudgetPlan().fixedMonthlyExpense;
  }

  function computeLoanSchedule(loan) {
    const principal = Math.max(0, Math.round(Number(loan.principal) || 0));
    const termMonths = Math.max(1, Math.min(120, Math.round(Number(loan.termMonths) || 1)));
    const rate = Math.max(0, Number(loan.monthlyRate) || 0);
    const paidCount = Math.max(0, Math.min(termMonths, Math.round(Number(loan.paidCount) || 0)));
    const startMonth = /^\d{4}-\d{2}$/.test(String(loan.startMonth || '')) ? loan.startMonth : getCurrentMonthStr();

    const totalInterest = rate === 0 ? 0 : Math.round(principal * rate * termMonths);
    const totalPayable = principal + totalInterest;
    const baseMp = termMonths === 1 ? totalPayable : Math.round(principal / termMonths + principal * rate);

    const terms = [];
    let paidAmount = 0;
    for (let k = 1; k <= termMonths; k++) {
      const amount =
        termMonths > 1 && k === termMonths ? Math.max(0, totalPayable - baseMp * (termMonths - 1)) : baseMp;
      const ym = addMonthsYM(startMonth, k - 1);
      const isPaid = k <= paidCount;
      if (isPaid) paidAmount += amount;
      terms.push({
        termIndex: k,
        ym,
        amount,
        isPaid,
        isNext: k === paidCount + 1
      });
    }

    return {
      principal,
      termMonths,
      rate,
      paidCount,
      totalInterest,
      totalPayable,
      paidAmount,
      remainingAmount: Math.max(0, totalPayable - paidAmount),
      baseMp,
      nextTerm: terms.find((t) => !t.isPaid) || null,
      terms
    };
  }

  function computeLoanDuesForMonth(ymStr) {
    let borrowDue = 0;
    let lendDue = 0;
    for (const loan of getLoans()) {
      const sched = computeLoanSchedule(loan);
      for (const term of sched.terms) {
        if (term.ym === ymStr && !term.isPaid) {
          if (loan.direction === 'lend') lendDue += term.amount;
          else borrowDue += term.amount;
        }
      }
    }
    return { borrowDue, lendDue };
  }

  function buildFutureCashflowProjection(monthsCount, startBal, livingOverride) {
    const plan = getBudgetPlan();
    const curYM = getCurrentMonthStr();
    const nextStartYM = addMonthsYM(curYM, 1);
    const baseIncome = computeProjectedIncome(plan, curYM).income;
    const living =
      typeof livingOverride === 'number' && !Number.isNaN(livingOverride)
        ? Math.max(0, Math.round(livingOverride))
        : getEffectiveFixedMonthlyExpense(plan);
    const sched = compute12MonthSchedule(nextStartYM, 'all').slice(0, monthsCount);

    let runningBal = startBal;
    let totalIncome = 0;
    let totalSpend = 0;
    let firstNegativeMonth = null;
    let recoveryMonth = null;
    const startsNegative = startBal < 0;
    let maxBarVal = 0;
    const rows = [];

    for (let i = 0; i < monthsCount; i++) {
      const ym = addMonthsYM(nextStartYM, i);
      const deferredDue = sched[i] ? sched[i].remaining : 0;
      const loanDues = computeLoanDuesForMonth(ym);
      const income = baseIncome + loanDues.lendDue;
      const totalMonthSpend = living + deferredDue + loanDues.borrowDue;
      const net = income - totalMonthSpend;
      runningBal += net;
      if (runningBal < 0 && !firstNegativeMonth) firstNegativeMonth = ym;
      if (startsNegative && runningBal >= 0 && !recoveryMonth) recoveryMonth = ym;

      totalIncome += income;
      totalSpend += totalMonthSpend;
      maxBarVal = Math.max(maxBarVal, income, totalMonthSpend);

      rows.push({
        ym,
        shortLabel: 'T' + parseInt(ym.slice(5, 7), 10) + '/' + ym.slice(2, 4),
        baseIncome,
        loanLend: loanDues.lendDue,
        income,
        living,
        deferred: deferredDue,
        loanBorrow: loanDues.borrowDue,
        totalSpend: totalMonthSpend,
        net,
        projectedBalance: runningBal
      });
    }

    return {
      rows,
      baseIncome,
      living,
      avgIncome: Math.round(totalIncome / Math.max(1, monthsCount)),
      avgSpend: Math.round(totalSpend / Math.max(1, monthsCount)),
      avgNet: Math.round((totalIncome - totalSpend) / Math.max(1, monthsCount)),
      endBalance: runningBal,
      totalIncome,
      totalSpend,
      firstNegativeMonth,
      recoveryMonth,
      startsNegative,
      maxBarVal
    };
  }

  // Month totals: strictly separates Actual Cash Spend (Thực chi) from Billed/Recurring/Loan Projected Spend (Dự chi)
  function computeMonthSummary(ymStr) {
    let income = 0;
    let cashExpense = 0;
    let billExpense = 0;
    const spendItems = [];
    const billItems = [];
    const expenseByMember = {};
    const incomeByMember = {};
    const expenseByCategory = {};
    const incomeByCategory = {};
    const monthTxs = [];

    for (const tx of state.data.transactions) {
      const bill = getBillForMonth(tx, ymStr);
      if (bill) {
        const item = { ...tx, amount: bill.amount, termIndex: bill.termIndex, inst: bill.inst, isBill: true };
        billExpense += bill.amount;
        billItems.push(item);
      }
      if (!tx.date || !tx.date.startsWith(ymStr)) continue;
      monthTxs.push(tx);
      const amt = Math.round(Number(tx.amount) || 0);

      // Strictly exclude transfer, bill_pay & pay-later billed purchases from actual cash totals
      if (tx.type === 'income') {
        income += amt;
        if (tx.owner) incomeByMember[tx.owner] = (incomeByMember[tx.owner] || 0) + amt;

        const catKey = tx.categoryId || '__uncat__';
        incomeByCategory[catKey] = (incomeByCategory[catKey] || 0) + amt;
      } else if (tx.type === 'expense' && !tx.firstBillMonth) {
        cashExpense += amt;
        spendItems.push(tx);
        if (tx.owner) expenseByMember[tx.owner] = (expenseByMember[tx.owner] || 0) + amt;
        const catKey = tx.categoryId || '__uncat__';
        expenseByCategory[catKey] = (expenseByCategory[catKey] || 0) + amt;
      }
    }

    const loanDues = computeLoanDuesForMonth(ymStr);
    const curYM = getCurrentMonthStr();
    const fixedCostTotal = ymStr >= curYM ? getActiveFixedCostsTotal() : 0;
    const projectedExpense = billExpense + loanDues.borrowDue + fixedCostTotal;

    monthTxs.sort((a, b) => {
      if (a.date !== b.date) return a.date < b.date ? 1 : -1;
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });

    return {
      income,
      expense: cashExpense,
      cashExpense,
      billExpense,
      fixedCostTotal,
      loanBorrowDue: loanDues.borrowDue,
      loanLendDue: loanDues.lendDue,
      projectedExpense,
      billItems,
      spendItems,
      net: income - cashExpense,
      projectedNet: income + loanDues.lendDue - cashExpense - projectedExpense,
      expenseByMember,
      incomeByMember,
      expenseByCategory,
      incomeByCategory,
      transactions: monthTxs
    };
  }

  function compute12MonthSchedule(startYM, channelFilterId, txList) {
    const transactions = txList || state.data.transactions;
    const deferredChannels = getDeferredChannels().filter(
      (c) => channelFilterId === 'all' || c.id === channelFilterId
    );
    const allowedIds = new Set(deferredChannels.map((c) => c.id));
    const months = [];

    for (let i = 0; i < 12; i++) {
      const ym = addMonthsYM(startYM, i);
      const channelGroups = {};

      for (const ch of deferredChannels) {
        channelGroups[ch.id] = {
          channel: ch,
          scheduled: 0,
          paid: 0,
          settled: 0,
          remaining: 0,
          items: []
        };
      }

      for (const tx of transactions) {
        if (!allowedIds.has(tx.channel)) continue;
        const grp = channelGroups[tx.channel];
        if (!grp) continue;

        const bill = getBillForMonth(tx, ym);
        if (bill) {
          grp.scheduled += bill.amount;
          if (isPaidBeforeEntry(tx, ym)) grp.settled += bill.amount;
          grp.items.push({ tx, termIndex: bill.termIndex, inst: bill.inst, monthlyPayment: bill.amount });
        } else if (tx.type === 'bill_pay' && tx.billMonthRef === ym) {
          grp.paid += Number(tx.amount) || 0;
        }
      }

      let monthScheduled = 0;
      let monthPaid = 0;
      let monthRemaining = 0;
      const activeGroups = [];

      for (const ch of deferredChannels) {
        const g = channelGroups[ch.id];
        const notPaid = Math.max(0, g.scheduled - g.paid);
        g.settled = Math.min(g.settled, notPaid);
        g.remaining = notPaid - g.settled;
        monthScheduled += g.scheduled;
        monthPaid += g.paid;
        monthRemaining += g.remaining;
        if (g.scheduled > 0 || g.paid > 0) {
          activeGroups.push(g);
        }
      }

      months.push({
        ym,
        scheduled: monthScheduled,
        paid: monthPaid,
        // Sum per channel: overpaying one channel must not hide another channel's debt
        remaining: monthRemaining,
        groups: activeGroups
      });
    }

    return months;
  }

  // Bill months before curYM that are still unpaid (oldest first).
  // Money overpaid in any month of a channel is credited to its oldest unpaid month.
  function computeOverdueMonths(curYM, channelFilterId) {
    const allowedIds = new Set(
      getDeferredChannels()
        .filter((c) => channelFilterId === 'all' || c.id === channelFilterId)
        .map((c) => c.id)
    );
    const credit = {};
    let firstYM = '';
    let lastYM = '';
    for (const tx of state.data.transactions) {
      if (!allowedIds.has(tx.channel)) continue;
      if (tx.type === 'expense' && tx.firstBillMonth && tx.lastBillMonth) {
        if (!firstYM || tx.firstBillMonth < firstYM) firstYM = tx.firstBillMonth;
        if (!lastYM || tx.lastBillMonth > lastYM) lastYM = tx.lastBillMonth;
      } else if (tx.type === 'bill_pay') {
        credit[tx.channel] = (credit[tx.channel] || 0) + (Number(tx.amount) || 0);
      }
    }
    if (!firstYM || firstYM >= curYM) return [];

    const past = [];
    for (let startYM = firstYM; startYM <= lastYM; startYM = addMonthsYM(startYM, 12)) {
      for (const m of compute12MonthSchedule(startYM, channelFilterId)) {
        for (const g of m.groups) {
          credit[g.channel.id] = (credit[g.channel.id] || 0) - Math.min(g.paid, g.scheduled);
        }
        if (m.ym < curYM) past.push(m);
      }
    }

    const overdue = [];
    for (const m of past) {
      const groups = [];
      for (const g of m.groups) {
        const used = Math.min(g.remaining, Math.max(0, credit[g.channel.id] || 0));
        credit[g.channel.id] -= used;
        g.remaining -= used;
        g.paid += used;
        if (g.remaining > 0) groups.push(g);
      }
      if (!groups.length) continue;
      overdue.push({
        ym: m.ym,
        overdue: true,
        scheduled: groups.reduce((s, g) => s + g.scheduled, 0),
        paid: groups.reduce((s, g) => s + g.paid, 0),
        remaining: groups.reduce((s, g) => s + g.remaining, 0),
        groups
      });
    }
    return overdue;
  }

  function computeOverdueTotal(curYM, channelFilterId) {
    return computeOverdueMonths(curYM, channelFilterId).reduce((s, m) => s + m.remaining, 0);
  }

  // ==================== STORAGE & API CLIENT ====================
  let cachedCodeGsText = '';

  function isValidAppsScriptUrl(url) {
    return /^https:\/\/script\.google\.com\/(?:a\/macros\/[^/\s]+\/s|macros\/s)\/[^/\s]+\/exec(\?.*)?$/i.test(
      String(url || '').trim()
    );
  }

  async function prefetchCodeGs() {
    if (cachedCodeGsText) return cachedCodeGsText;
    try {
      const res = await fetch('./Code.gs?v=220', { cache: 'no-store' });
      if (res.ok) {
        const txt = await res.text();
        if (txt && txt.includes('function doPost') && !txt.trim().startsWith('<!DOCTYPE')) {
          cachedCodeGsText = txt;
          return txt;
        }
      }
    } catch (_) {
      // Fallback to GitHub raw below
    }
    try {
      const rawRes = await fetch('https://raw.githubusercontent.com/PhucTrung-Pham/chi-tieu-pwa/main/Code.gs');
      if (rawRes.ok) {
        const txt = await rawRes.text();
        if (txt && txt.includes('function doPost')) {
          cachedCodeGsText = txt;
          return txt;
        }
      }
    } catch (_) {
      // ignore
    }
    return '';
  }

  function getSavedApiUrl() {
    return (localStorage.getItem(STORAGE_KEYS.API_URL) || '').trim();
  }

  function getConnectionConfig() {
    return {
      url: getSavedApiUrl(),
      pin: String(state.sessionPin || '').trim()
    };
  }

  function getSavedBackendMode() {
    return localStorage.getItem(STORAGE_KEYS.BACKEND_MODE) === 'firebase' ? 'firebase' : 'sheets';
  }

  function getFirebaseConfig() {
    if (window.PUPI_FIREBASE_CONFIG && window.PUPI_FIREBASE_CONFIG.apiKey && window.PUPI_FIREBASE_CONFIG.projectId) {
      return window.PUPI_FIREBASE_CONFIG;
    }
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.FB_CONFIG);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.apiKey && parsed.projectId) return parsed;
    } catch (_) {
      // ignore invalid JSON
    }
    return null;
  }

  async function loadFirebaseAdapter() {
    if (!fbAdapter) {
      fbAdapter = await import('./firebase-adapter.js');
    }
    return fbAdapter;
  }

  function getSheetsRememberPref() {
    return localStorage.getItem(STORAGE_KEYS.SHEETS_REMEMBER) !== 'false';
  }

  function getFbRememberPref() {
    return localStorage.getItem(STORAGE_KEYS.FB_REMEMBER) !== 'false';
  }

  function getSavedSheetsPin() {
    if (!getSheetsRememberPref()) return '';
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.SHEETS_SAVED_PIN);
      if (!raw) return '';
      return decodeURIComponent(atob(raw));
    } catch (_) {
      return '';
    }
  }

  function saveSheetsPinIfRemembered(pin, remember) {
    localStorage.setItem(STORAGE_KEYS.SHEETS_REMEMBER, remember ? 'true' : 'false');
    if (remember && pin) {
      try {
        localStorage.setItem(STORAGE_KEYS.SHEETS_SAVED_PIN, btoa(encodeURIComponent(String(pin).trim())));
      } catch (_) {
        // ignore
      }
    } else {
      localStorage.removeItem(STORAGE_KEYS.SHEETS_SAVED_PIN);
    }
  }

  function prewarmFirebase(forceReload) {
    const cfg = getFirebaseConfig();
    if (!cfg) return Promise.resolve(null);
    if (!forceReload && fbInitialized && fbAdapter) {
      return Promise.resolve(fbAdapter);
    }
    if (!forceReload && fbInitPromise) {
      return fbInitPromise;
    }
    fbInitPromise = (async () => {
      const adapter = await loadFirebaseAdapter();
      await adapter.initFirebase(cfg, { rememberLogin: getFbRememberPref() });
      fbInitialized = true;
      return adapter;
    })().catch((err) => {
      fbInitPromise = null;
      fbInitialized = false;
      throw err;
    });
    return fbInitPromise;
  }

  function hasConnectionConfig() {
    if (state.backendMode === 'firebase') {
      return Boolean(fbAdapter && fbAdapter.getActiveSessionInfo().bookId);
    }
    const c = getConnectionConfig();
    return Boolean(c.url && c.pin);
  }

  function saveConnectionConfig(url, pin) {
    localStorage.setItem(STORAGE_KEYS.API_URL, String(url || '').trim());
    // Never persist PIN in localStorage — keep only in memory for this session
    localStorage.removeItem(STORAGE_KEYS.LEGACY_API_PIN);
    state.sessionPin = String(pin || '').trim();
  }

  function clearConnectionConfig() {
    localStorage.removeItem(STORAGE_KEYS.API_URL);
    localStorage.removeItem(STORAGE_KEYS.LEGACY_API_PIN);
    localStorage.removeItem(STORAGE_KEYS.PIN_VERIFIER);
    localStorage.removeItem(STORAGE_KEYS.SHEETS_SAVED_PIN);
    localStorage.removeItem(STORAGE_KEYS.CACHE);
    localStorage.removeItem(STORAGE_KEYS.FAILED_TX);
    state.sessionPin = '';
    state.unlocked = false;
  }

  // Salted SHA-256 local verifier (NEVER stores plaintext PIN; enables 0ms instant unlock + background sync)
  async function sha256Hex(text) {
    if (!window.crypto || !window.crypto.subtle) return '';
    const data = new TextEncoder().encode(String(text || ''));
    const buf = await window.crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }

  async function saveLocalPinVerifier(url, pin) {
    try {
      if (!window.crypto || !window.crypto.subtle) return;
      const saltBytes = new Uint8Array(16);
      window.crypto.getRandomValues(saltBytes);
      const salt = Array.from(saltBytes)
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      const hash = await sha256Hex(salt + ':' + String(url).trim() + ':' + String(pin).trim());
      if (hash) {
        localStorage.setItem(STORAGE_KEYS.PIN_VERIFIER, JSON.stringify({ salt, hash }));
      }
    } catch (_) {
      // Non-fatal fallback
    }
  }

  async function matchesLocalPinVerifier(url, pin) {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.PIN_VERIFIER);
      if (!raw || !localStorage.getItem(STORAGE_KEYS.CACHE)) return false;
      const parsed = JSON.parse(raw);
      if (!parsed || !parsed.salt || !parsed.hash) return false;
      const computed = await sha256Hex(parsed.salt + ':' + String(url).trim() + ':' + String(pin).trim());
      return Boolean(computed && computed === parsed.hash);
    } catch (_) {
      return false;
    }
  }

  function consumeUrlParamApiLink() {
    try {
      const params = new URLSearchParams(window.location.search);
      const apiParam = (params.get('api') || '').trim();
      const backendParam = (params.get('backend') || '').trim();
      const inviteParam = (params.get('invite') || '').trim().toUpperCase();
      const colorParam = (params.get('color') || '').trim();
      const darkParam = (params.get('dark') || '').trim();
      const modeParam = (params.get('mode') || '').trim();
      let changed = false;

      if (apiParam && isValidAppsScriptUrl(apiParam)) {
        localStorage.setItem(STORAGE_KEYS.API_URL, apiParam);
        localStorage.setItem(STORAGE_KEYS.BACKEND_MODE, 'sheets');
        changed = true;
      }
      if (backendParam === 'firebase' || inviteParam) {
        localStorage.setItem(STORAGE_KEYS.BACKEND_MODE, 'firebase');
        if (inviteParam) state.pendingFbInvite = inviteParam;
        changed = true;
      }
      if (isValidHexColor(colorParam)) {
        localStorage.setItem(STORAGE_KEYS.APP_COLOR, colorParam.toLowerCase());
        pushRecentColor(colorParam.toLowerCase());
        changed = true;
      }
      if (darkParam === '1' || darkParam === '0') {
        localStorage.setItem(STORAGE_KEYS.DARK_MODE, darkParam === '1' ? 'true' : 'false');
        changed = true;
      }
      if (modeParam === 'simple' || modeParam === 'full') {
        const orderPreset = modeParam === 'full' ? DASHBOARD_WIDGETS.map((w) => w.id) : [];
        localStorage.setItem(STORAGE_KEYS.DASHBOARD_ORDER, JSON.stringify(orderPreset));
        changed = true;
      }
      if (changed) {
        // Remove query params from address bar so URL isn't exposed in browser history
        const cleanUrl = window.location.pathname + (window.location.hash || '');
        window.history.replaceState({}, document.title, cleanUrl);
        return Boolean(apiParam && isValidAppsScriptUrl(apiParam));
      }
    } catch (_) {
      // Ignore invalid URLSearchParams
    }
    return false;
  }

  function getGreetingByHour() {
    const h = new Date().getHours();
    if (h >= 5 && h < 12) return 'Chào buổi sáng';
    if (h >= 12 && h < 18) return 'Chào buổi chiều';
    return 'Chào buổi tối';
  }

  const EYE_OPEN_SVG =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>';
  const EYE_OFF_SVG =
    '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>';

  function setSecretMasked(inputEl, btnEl, masked) {
    if (!inputEl || !btnEl) return;
    inputEl.type = masked ? 'password' : 'text';
    btnEl.innerHTML = masked ? EYE_OPEN_SVG : EYE_OFF_SVG;
    btnEl.setAttribute('aria-pressed', masked ? 'false' : 'true');
  }

  function wireSecretToggle(inputEl, btnEl) {
    if (!inputEl || !btnEl) return;
    setSecretMasked(inputEl, btnEl, true);
    btnEl.addEventListener('click', () => {
      setSecretMasked(inputEl, btnEl, inputEl.type !== 'password');
    });
  }

  function setLockBackendMode(mode) {
    const isFb = mode === 'firebase';
    state.backendMode = isFb ? 'firebase' : 'sheets';
    localStorage.setItem(STORAGE_KEYS.BACKEND_MODE, state.backendMode);

    document.querySelectorAll('#lockBackendSwitch [data-backend-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.backendMode === state.backendMode);
    });
    $('lockForm').classList.toggle('hidden', isFb);
    $('lockFirebasePanel').classList.toggle('hidden', !isFb);

    if (isFb) {
      const hasBuiltInCfg = Boolean(
        window.PUPI_FIREBASE_CONFIG && window.PUPI_FIREBASE_CONFIG.apiKey && window.PUPI_FIREBASE_CONFIG.projectId
      );
      const hasCfg = Boolean(getFirebaseConfig());
      $('fbConfigSetupBox').classList.toggle('hidden', hasCfg);
      $('btnToggleFbConfig').classList.toggle('hidden', hasBuiltInCfg);
      $('btnOpenFbGuide').classList.toggle('hidden', hasBuiltInCfg);
      $('fbLockError').classList.add('hidden');
      if (state.pendingFbInvite && $('fbLockInviteInput')) {
        $('fbLockInviteInput').value = state.pendingFbInvite;
      }
      $('lockSubtitle').textContent = 'Chi tiêu Pupi · Cloud Data';
      updateFbLockSessionUI();
      if (hasCfg) {
        prewarmFirebase()
          .then(() => updateFbLockSessionUI())
          .catch(() => {
            // Will surface cleanly if user clicks Sign In
          });
      }
    } else {
      $('lockSubtitle').textContent = 'Chi tiêu Pupi · Data cá nhân';
    }
  }

  function renderLockScreen(noticeText) {
    const savedUrl = getSavedApiUrl();
    $('lockGreeting').textContent = getGreetingByHour();

    $('lockApiUrl').value = savedUrl;
    $('lockUrlField').classList.toggle('hidden', Boolean(savedUrl));
    $('btnToggleLockUrl').classList.toggle('hidden', !savedUrl);
    $('btnToggleLockUrl').textContent = 'Đổi sổ Google Sheets';
    $('lockPinInput').value = '';
    setSecretMasked($('lockPinInput'), $('btnToggleLockPinMask'), true);
    if ($('cbSheetsRememberLogin')) $('cbSheetsRememberLogin').checked = getSheetsRememberPref();
    if ($('cbFbRememberLogin')) $('cbFbRememberLogin').checked = getFbRememberPref();
    if ($('sheetTemplateBox')) $('sheetTemplateBox').classList.add('hidden');
    $('lockError').classList.add('hidden');
    $('lockError').textContent = '';

    setLockBackendMode(getSavedBackendMode());

    if (noticeText) {
      $('lockNotice').textContent = noticeText;
      $('lockNotice').classList.remove('hidden');
    } else {
      $('lockNotice').classList.add('hidden');
      $('lockNotice').textContent = '';
    }

    $('lockScreen').classList.remove('hidden');
    $('appShell').classList.add('locked');

    if (window.PupiMotion) {
      window.PupiMotion.onLockOpen();
    }

    setTimeout(() => {
      if (state.backendMode === 'sheets') {
        if (savedUrl) $('lockPinInput').focus();
        else $('lockApiUrl').focus();
      }
    }, 60);
  }

  function showFbLockError(message) {
    const errEl = $('fbLockError');
    errEl.textContent = String(message || 'Không thể đăng nhập Firebase.');
    errEl.classList.remove('hidden');
  }

  async function finishFirebaseUnlock(inviteCode) {
    const adapter = await loadFirebaseAdapter();
    const preferredBookId = (localStorage.getItem(STORAGE_KEYS.FB_BOOK_ID) || '').trim();
    const bookId = await adapter.ensureUserBook(preferredBookId, inviteCode);
    localStorage.setItem(STORAGE_KEYS.FB_BOOK_ID, bookId);
    localStorage.setItem(STORAGE_KEYS.BACKEND_MODE, 'firebase');
    state.backendMode = 'firebase';
    state.pendingFbInvite = '';

    const data = await adapter.dispatchAction('bootstrap', {});
    applySyncedData(data);
    setSyncBadge('ok', 'Cloud Realtime');
    unlockAppUI();

    await adapter.subscribeRealtime((liveData) => {
      if (state.backendMode !== 'firebase' || !state.unlocked) return;
      applySyncedData(liveData);
      setSyncBadge('ok', 'Cloud Realtime');
    });
  }

  function updateFbLockSessionUI() {
    const savedBox = $('fbSavedAccountBox');
    const savedText = $('fbSavedAccountText');
    const switchBtn = $('btnFbSwitchAccount');
    const signBtn = $('btnFbGoogleSignIn');
    if (!savedBox || !signBtn) return;

    const user = fbAdapter && typeof fbAdapter.getCurrentUserSummary === 'function' ? fbAdapter.getCurrentUserSummary() : null;
    if (user && (user.email || user.displayName)) {
      savedBox.classList.remove('hidden');
      if (savedText) savedText.textContent = 'Đã lưu đăng nhập: ' + (user.email || user.displayName);
      if (switchBtn) switchBtn.classList.remove('hidden');
      if (!signBtn.disabled) {
        signBtn.querySelector('span').textContent = 'Mở lại sổ ngay';
      }
    } else {
      savedBox.classList.add('hidden');
      if (switchBtn) switchBtn.classList.add('hidden');
      if (!signBtn.disabled) {
        signBtn.querySelector('span').textContent = 'Đăng nhập bằng Google';
      }
    }
  }

  async function handleFirebaseGoogleSignIn() {
    const cfg = getFirebaseConfig();
    if (!cfg) {
      $('fbConfigSetupBox').classList.remove('hidden');
      showFbLockError('Chưa có Firebase Config. Hãy dán JSON cấu hình Firebase ở khung trên trước.');
      return;
    }

    const btn = $('btnFbGoogleSignIn');
    const inviteCode = ($('fbLockInviteInput').value || '').trim().toUpperCase();
    const rememberFb = $('cbFbRememberLogin') ? $('cbFbRememberLogin').checked : getFbRememberPref();
    localStorage.setItem(STORAGE_KEYS.FB_REMEMBER, rememberFb ? 'true' : 'false');
    btn.disabled = true;
    $('fbLockError').classList.add('hidden');

    // If Firebase already has a persisted Google login on this device, unlock instantly in 0ms without re-auth!
    const existing = fbAdapter && typeof fbAdapter.getCurrentUserSummary === 'function' ? fbAdapter.getCurrentUserSummary() : null;
    if (existing && fbInitialized) {
      btn.querySelector('span').textContent = 'Đang mở sổ của bạn...';
      try {
        if (fbAdapter.setAuthRemember) await fbAdapter.setAuthRemember(rememberFb);
        await finishFirebaseUnlock(inviteCode);
        showToast('Đã mở lại phiên Cloud Data đã lưu!', 'success');
        return;
      } catch (err) {
        showFbLockError(err && err.message ? err.message : 'Không thể mở sổ đã lưu.');
        return;
      } finally {
        btn.disabled = false;
        updateFbLockSessionUI();
      }
    }

    btn.querySelector('span').textContent = 'Đang mở đăng nhập Google...';

    try {
      sessionStorage.setItem('ct_fb_redirect_pending', '1');
      if (inviteCode) sessionStorage.setItem('ct_fb_pending_invite', inviteCode);
      else sessionStorage.removeItem('ct_fb_pending_invite');
    } catch (_) {
      // ignore storage quota errors
    }

    let isRedirecting = false;
    try {
      let signInPromise;
      // Preserve synchronous user click gesture when SDK is already pre-warmed (prevents popup blocker!)
      if (fbAdapter && fbInitialized) {
        signInPromise = fbAdapter.signInWithGoogle();
      } else {
        await prewarmFirebase();
        signInPromise = fbAdapter.signInWithGoogle();
      }

      const res = await signInPromise;
      if (res && res.redirecting) {
        isRedirecting = true;
        btn.querySelector('span').textContent = 'Đang chuyển tới Google...';
        return;
      }

      try {
        sessionStorage.removeItem('ct_fb_redirect_pending');
        sessionStorage.removeItem('ct_fb_pending_invite');
      } catch (_) {
        // ignore
      }
      await finishFirebaseUnlock(inviteCode);
      showToast('Đã kết nối Cloud Data Realtime thành công!', 'success');
    } catch (err) {
      try {
        sessionStorage.removeItem('ct_fb_redirect_pending');
      } catch (_) {
        // ignore
      }
      showFbLockError(err && err.message ? err.message : 'Đăng nhập Google thất bại.');
    } finally {
      if (!isRedirecting) {
        btn.disabled = false;
        updateFbLockSessionUI();
      }
    }
  }

  function showLockError(message) {
    const errEl = $('lockError');
    errEl.textContent = String(message || 'Không thể mở khóa.');
    errEl.classList.remove('hidden');
    const card = $('lockScreen').querySelector('.lock-card');
    if (card) {
      card.classList.remove('shake');
      void card.offsetWidth;
      card.classList.add('shake');
    }
  }

  function unlockAppUI() {
    state.unlocked = true;
    $('lockScreen').classList.add('hidden');
    $('appShell').classList.remove('locked');
    $('lockPinInput').value = '';
    $('lockError').classList.add('hidden');
    setTimeout(promptFailedTx, 300);
  }

  function lockApp(noticeText) {
    if (fbAdapter) {
      fbAdapter.stopRealtime();
    }
    state.sessionPin = '';
    state.unlocked = false;
    closeModal();
    $('cfgApiPin').value = '';
    if ($('btnFbGoogleSignIn')) {
      $('btnFbGoogleSignIn').disabled = false;
    }
    setSyncBadge('', 'Đã khóa');
    renderLockScreen(noticeText || 'Ứng dụng đã được khóa.');
  }

  async function handleUnlockSubmit(e) {
    e.preventDefault();
    const urlVisible = !$('lockUrlField').classList.contains('hidden');
    const url = (urlVisible ? $('lockApiUrl').value : getSavedApiUrl()).trim();
    const pin = $('lockPinInput').value.trim();

    if (!url || !isValidAppsScriptUrl(url)) {
      $('lockUrlField').classList.remove('hidden');
      let hint = 'Link phải có dạng https://script.google.com/macros/s/.../exec';
      if (/docs\.google\.com\/spreadsheets/i.test(url)) {
        hint = 'Bạn vừa dán link Google Sheet — cần dán link Web App đuôi /exec sau khi bấm Triển khai trong Apps Script.';
      } else if (/\/dev(\?.*)?$/i.test(url)) {
        hint = 'Đây là link thử nghiệm (/dev) — hãy copy link chính thức đuôi /exec.';
      }
      showLockError(hint);
      $('lockApiUrl').focus();
      return;
    }

    if (!pin) {
      showLockError('Vui lòng nhập mã PIN.');
      $('lockPinInput').focus();
      return;
    }

    const rememberSheets = $('cbSheetsRememberLogin') ? $('cbSheetsRememberLogin').checked : getSheetsRememberPref();
    $('lockError').classList.add('hidden');

    // Fast Path (0ms Instant Unlock): verify against salted SHA-256 local hash,
    // unlock immediately with cached data, and sync fresh Google Sheets data in background!
    const fastMatched = await matchesLocalPinVerifier(url, pin);
    if (fastMatched) {
      saveConnectionConfig(url, pin);
      saveSheetsPinIfRemembered(pin, rememberSheets);
      loadCachedData();
      ensureValidEntrySelections();
      renderAll();
      unlockAppUI();
      setSyncBadge('loading', 'Đang đồng bộ nền...');
      // Background authoritative check & sync with Google Sheets
      syncFromServer(true).then((ok) => {
        if (!ok && state.unlocked) {
          // Handled inside syncFromServer (re-locks automatically if PIN was changed on another device)
        }
      });
      return;
    }

    // First-time on this device (or after PIN changed on another device): verify directly with server
    const btn = $('btnUnlockApp');
    btn.disabled = true;
    btn.textContent = 'Đang xác thực & đồng bộ...';

    try {
      const data = await apiCallWithCredentials(url, pin, 'bootstrap', {});
      saveConnectionConfig(url, pin);
      saveSheetsPinIfRemembered(pin, rememberSheets);
      await saveLocalPinVerifier(url, pin);
      applySyncedData(data);
      unlockAppUI();
      showToast('Mở khóa & đồng bộ thành công!', 'success');
    } catch (err) {
      const errMsg = String((err && err.message) || '');
      if (errMsg.includes('PIN_NOT_SET') || errMsg.includes('Chua cau hinh APP_PIN')) {
        if (pin.length < 4 || pin.length > 32) {
          showLockError('Sổ mới chưa có mã PIN — hãy nhập mã PIN từ 4 đến 32 ký tự để khởi tạo.');
          return;
        }
        const okSetup = await showConfirmModal({
          title: 'Đặt mã PIN cho sổ mới?',
          message:
            'Google Sheet này vừa tạo và chưa có mã PIN bảo mật. Đặt mã PIN bạn vừa nhập làm mã bảo mật chính thức và tự tạo đủ 6 bảng dữ liệu luôn nhé?',
          confirmText: 'Đặt PIN & Mở sổ',
          danger: false
        });
        if (!okSetup) return;
        try {
          btn.disabled = true;
          btn.textContent = 'Đang đặt PIN & tạo 6 bảng...';
          const initData = await apiCallWithCredentials(url, pin, 'setupPin', { pin });
          saveConnectionConfig(url, pin);
          saveSheetsPinIfRemembered(pin, rememberSheets);
          await saveLocalPinVerifier(url, pin);
          applySyncedData(initData);
          unlockAppUI();
          showToast('Đã đặt mã PIN, khởi tạo 6 bảng & mở sổ thành công!', 'success');
          return;
        } catch (setupErr) {
          state.sessionPin = '';
          showLockError((setupErr && setupErr.message) || 'Không thể đặt mã PIN cho sổ mới.');
          return;
        }
      }
      state.sessionPin = '';
      showLockError(errMsg || 'Mã PIN không đúng hoặc không thể kết nối Google Sheets.');
      $('lockPinInput').value = '';
      $('lockPinInput').focus();
    } finally {
      btn.disabled = false;
      btn.textContent = 'Mở khóa & Đồng bộ';
    }
  }

  function loadCachedData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.CACHE);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.channels) && Array.isArray(parsed.paymentMethods)) {
        state.data = {
          transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
          categories: Array.isArray(parsed.categories) ? parsed.categories : [],
          channels: parsed.channels.length ? parsed.channels : cloneDefaultData().channels,
          paymentMethods: parsed.paymentMethods.length ? parsed.paymentMethods : cloneDefaultData().paymentMethods,
          members: Array.isArray(parsed.members) ? parsed.members : [],
          jars: Array.isArray(parsed.jars) ? parsed.jars : [],
          loans: Array.isArray(parsed.loans) ? parsed.loans : [],
          fixedCosts: Array.isArray(parsed.fixedCosts) ? parsed.fixedCosts : [],
          config: parsed.config || cloneDefaultData().config
        };
      }
    } catch (_) {
      // Ignore corrupt cache
    }
  }

  function saveCachedData() {
    try {
      localStorage.setItem(STORAGE_KEYS.CACHE, JSON.stringify(state.data));
    } catch (_) {
      // Ignore quota errors
    }
  }

  async function rawApiCall(url, pin, action, payload) {
    if (!url) {
      throw new Error('Chưa có URL Web App.');
    }

    let res;
    try {
      res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8'
        },
        body: JSON.stringify({
          pin: pin || '',
          action,
          payload: payload || {}
        })
      });
    } catch (_) {
      throw new Error(
        'Bị chặn CORS hoặc không kết nối được Apps Script. Kiểm tra Deploy: Thực thi = Tôi, Quyền truy cập = Bất kỳ ai và đã bấm Allow.'
      );
    }

    const text = await res.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch (_) {
      throw new Error('Phản hồi từ Apps Script không phải JSON. Kiểm tra quyền triển khai "Anyone" và đúng URL /exec.');
    }
    return json;
  }

  async function apiCallWithCredentials(url, pin, action, payload) {
    if (!url || !pin) {
      throw new Error('Chưa có URL Web App hoặc mã PIN phiên hiện tại.');
    }

    const json = await rawApiCall(url, pin, action, payload);
    if (!json || !json.ok) {
      throw new Error((json && json.error) || 'Lỗi không xác định từ máy chủ.');
    }

    return json.data;
  }

  async function apiCall(action, payload) {
    if (state.backendMode === 'firebase') {
      const adapter = await loadFirebaseAdapter();
      return adapter.dispatchAction(action, payload);
    }
    const { url, pin } = getConnectionConfig();
    return apiCallWithCredentials(url, pin, action, payload);
  }

  function applySyncedData(data) {
    state.data = {
      transactions: Array.isArray(data.transactions) ? data.transactions : [],
      categories: Array.isArray(data.categories) ? data.categories : [],
      channels: Array.isArray(data.channels) && data.channels.length ? data.channels : cloneDefaultData().channels,
      paymentMethods:
        Array.isArray(data.paymentMethods) && data.paymentMethods.length
          ? data.paymentMethods
          : cloneDefaultData().paymentMethods,
      members: Array.isArray(data.members) ? data.members : [],
      jars: Array.isArray(data.jars) ? data.jars : getJars(),
      loans: Array.isArray(data.loans) ? data.loans : getLoans(),
      fixedCosts: Array.isArray(data.fixedCosts) ? data.fixedCosts : getFixedCosts(),
      config: data.config || cloneDefaultData().config
    };

    saveCachedData();
    state.lastSyncedAt = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    setSyncBadge('ok', 'Đã đồng bộ ' + state.lastSyncedAt);
    ensureValidEntrySelections();
    renderAll();
  }

  function setSyncBadge(statusClass, text) {
    const el = $('syncStatus');
    if (!el) return;
    el.className = 'sync-badge ' + (statusClass || '');
    el.textContent = text;
  }

  async function syncFromServer(silent) {
    if (!hasConnectionConfig()) {
      updateConnectionBanner();
      setSyncBadge('', 'Chưa kết nối');
      return false;
    }

    state.syncing = true;
    $('btnSync').classList.add('spinning');
    setSyncBadge('loading', 'Đang đồng bộ...');

    try {
      let data;
      if (state.backendMode === 'sheets') {
        // Let queued saves land first, otherwise the older server copy hides them
        for (let i = 0; i < 3; i++) {
          await writeQueue;
          data = await apiCall('bootstrap', {});
          if (pendingWrites === 0) break;
        }
        const { url, pin } = getConnectionConfig();
        if (pin) {
          saveLocalPinVerifier(url, pin);
          saveSheetsPinIfRemembered(pin, getSheetsRememberPref());
        }
      } else {
        data = await apiCall('bootstrap', {});
      }
      applySyncedData(data);
      setTimeout(promptFailedTx, 0);
      if (state.backendMode === 'firebase') {
        setSyncBadge('ok', 'Cloud Realtime');
      }
      if (!silent) {
        showToast(
          state.backendMode === 'firebase'
            ? 'Đã đồng bộ từ Cloud Data.'
            : 'Đã đồng bộ từ Data cá nhân.',
          'success'
        );
      }
      return true;
    } catch (err) {
      const msg = err && err.message ? err.message : 'Không thể đồng bộ dữ liệu.';
      // If PIN was changed on another device, immediately invalidate local verifier and re-lock!
      if (msg.indexOf('Ma PIN khong dung') !== -1 || msg.indexOf('Tam khoa') !== -1) {
        localStorage.removeItem(STORAGE_KEYS.PIN_VERIFIER);
        // Forget the wrong PIN too, or every app open burns one of the 5 attempts
        localStorage.removeItem(STORAGE_KEYS.SHEETS_SAVED_PIN);
        lockApp('Mã PIN đã thay đổi hoặc không hợp lệ. Vui lòng nhập lại mã PIN mới.');
        showLockError(msg);
        return false;
      }
      setSyncBadge('error', 'Lỗi đồng bộ');
      showToast(msg, 'error');
      return false;
    } finally {
      state.syncing = false;
      $('btnSync').classList.remove('spinning');
      updateConnectionBanner();
    }
  }

  // ==================== OPTIMISTIC WRITE QUEUE & ID MAP ====================
  const tempIdToRealId = {};
  let writeQueue = Promise.resolve();
  let pendingWrites = 0;

  function resolveServerId(id) {
    let cur = id;
    const visited = new Set();
    while (cur && tempIdToRealId[cur] && !visited.has(cur)) {
      visited.add(cur);
      cur = tempIdToRealId[cur];
    }
    return cur;
  }

  function makeTempId(prefix) {
    return 'tmp_' + prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  }

  function enqueueBackgroundWrite(taskFn, onErrorRollback) {
    pendingWrites++;
    setSyncBadge('loading', 'Đang lưu lên Sheet' + (pendingWrites > 1 ? ' (' + pendingWrites + ')' : '') + '...');

    writeQueue = writeQueue
      .then(async () => {
        try {
          await taskFn();
          saveCachedData();
        } catch (err) {
          if (typeof onErrorRollback === 'function') {
            onErrorRollback(err);
          }
          saveCachedData();
          renderAll();
          setSyncBadge('error', 'Lỗi đồng bộ');
          const msg = err && err.message ? err.message : 'Không thể đồng bộ lên Google Sheets.';
          showToast(msg, 'error');
        } finally {
          pendingWrites = Math.max(0, pendingWrites - 1);
          if (pendingWrites === 0) {
            state.lastSyncedAt = new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
            if ($('syncStatus') && !$('syncStatus').classList.contains('error')) {
              setSyncBadge('ok', 'Đã lưu ' + state.lastSyncedAt);
            }
          } else {
            setSyncBadge('loading', 'Đang lưu lên Sheet (' + pendingWrites + ')...');
          }
        }
      });

    return writeQueue;
  }

  // Undo ONE failed change without touching other changes made in the meantime
  function restoreListItem(listName, snapshot, id) {
    const realId = resolveServerId(id);
    const isTarget = (x) => x.id === id || x.id === realId;
    const prev = snapshot.find(isTarget);
    const list = (state.data[listName] || []).slice();
    const idx = list.findIndex(isTarget);
    if (prev) {
      const restored = { ...prev, id: realId };
      if (idx !== -1) list[idx] = restored;
      else list.splice(Math.min(snapshot.indexOf(prev), list.length), 0, restored);
    } else if (idx !== -1) {
      list.splice(idx, 1);
    }
    state.data[listName] = list;
  }

  function upsertTx(tx, oldId) {
    // A sync may already have brought in the saved copy next to the local one: keep only one
    const isTarget = (t) => t.id === oldId || t.id === tx.id;
    const list = state.data.transactions;
    const idx = list.findIndex(isTarget);
    if (idx === -1) list.push(tx);
    else state.data.transactions = list.map((t, i) => (i === idx ? tx : t)).filter((t, i) => i === idx || !isTarget(t));
  }

  function refreshTxViews() {
    if (state.activeTab === 'overview') renderOverview();
    else if (state.activeTab === 'deferred') renderDeferred();
    else if (state.activeTab === 'goals') renderGoals();
  }

  // ---- New transactions that could not be saved: kept on this device until retried or discarded ----
  const deletedTxIds = new Set();
  let failedTxPromptOpen = false;

  function getCurrentBookKey() {
    return state.backendMode === 'firebase'
      ? 'fb:' + (localStorage.getItem(STORAGE_KEYS.FB_BOOK_ID) || '')
      : 'sheets:' + getSavedApiUrl();
  }

  function readFailedTxs() {
    try {
      const list = JSON.parse(localStorage.getItem(STORAGE_KEYS.FAILED_TX) || '[]');
      return Array.isArray(list) ? list.filter((f) => f && f.tx && f.tx.id) : [];
    } catch (_) {
      return [];
    }
  }

  function writeFailedTxs(list) {
    try {
      if (list.length) localStorage.setItem(STORAGE_KEYS.FAILED_TX, JSON.stringify(list));
      else localStorage.removeItem(STORAGE_KEYS.FAILED_TX);
    } catch (_) {
      // Ignore quota errors
    }
  }

  function isSameTxContent(a, b) {
    return ['type', 'date', 'owner', 'toOwner', 'categoryId', 'channel', 'note', 'billMonthRef', 'amount'].every(
      (k) => String(a[k] == null ? '' : a[k]) === String(b[k] == null ? '' : b[k])
    );
  }

  function withServerIds(tx) {
    const out = { ...tx };
    ['owner', 'toOwner', 'categoryId', 'methodId', 'channel'].forEach((k) => {
      out[k] = out[k] ? resolveServerId(out[k]) : '';
    });
    return out;
  }

  // A lost response can hide a successful save, so look for it before sending again
  async function findAlreadySavedTx(tx, similarIds) {
    const data = await apiCall('bootstrap', {});
    const known = new Set(similarIds.map(resolveServerId).concat(Object.values(tempIdToRealId)));
    return (data.transactions || []).find((t) => !known.has(t.id) && isSameTxContent(t, tx)) || null;
  }

  function enqueueAddTx(tx, retryOf) {
    const bookKey = getCurrentBookKey();
    const similarIds = retryOf
      ? retryOf.similarIds || []
      : state.data.transactions.filter((t) => t.id !== tx.id && isSameTxContent(t, tx)).map((t) => t.id);

    return enqueueBackgroundWrite(
      async () => {
        const payload = withServerIds(tx);
        let saved = retryOf ? await findAlreadySavedTx(payload, similarIds) : null;
        if (!saved) {
          delete payload.id;
          const res = await apiCall('addTransaction', payload);
          saved = res && res.transaction;
        }
        if (!saved || !saved.id) return;
        tempIdToRealId[tx.id] = saved.id;
        if (!deletedTxIds.has(tx.id)) upsertTx(saved, tx.id);
        refreshTxViews();
      },
      (err) => {
        restoreListItem('transactions', [], tx.id);
        if (deletedTxIds.has(tx.id)) return;
        writeFailedTxs(
          readFailedTxs().concat({
            bookKey,
            tx: withServerIds(tx),
            similarIds: similarIds.map(resolveServerId),
            error: (err && err.message) || ''
          })
        );
        setTimeout(promptFailedTx, 0);
      }
    );
  }

  async function promptFailedTx() {
    if (failedTxPromptOpen || !state.unlocked) return;
    const bookKey = getCurrentBookKey();
    const item = readFailedTxs().find((f) => f.bookKey === bookKey);
    if (!item) return;
    if (activeConfirmResolve) {
      setTimeout(promptFailedTx, 1000);
      return;
    }

    failedTxPromptOpen = true;
    const label =
      formatVnd(item.tx.amount) + ' ngày ' + formatDateVN(item.tx.date) + (item.tx.note ? ' (' + item.tx.note + ')' : '');
    const retry = await showConfirmModal({
      title: 'Chưa lưu được giao dịch',
      message: label + ' chưa lên sổ. ' + (item.error || ''),
      confirmText: 'Thử lại',
      cancelText: 'Bỏ khoản này',
      danger: false
    });
    const discard =
      !retry &&
      (await showConfirmModal({
        title: 'Bỏ hẳn giao dịch này?',
        message: label + ' sẽ không được lưu vào sổ.',
        confirmText: 'Bỏ hẳn',
        cancelText: 'Giữ lại',
        danger: true
      }));
    failedTxPromptOpen = false;

    // Locked or switched book while the dialog was open: keep it for next time
    if (!state.unlocked || getCurrentBookKey() !== bookKey) return;
    if (retry || discard) {
      writeFailedTxs(readFailedTxs().filter((f) => f.tx.id !== item.tx.id));
    }
    if (retry) {
      upsertTx(item.tx, item.tx.id);
      refreshTxViews();
      enqueueAddTx(item.tx, item);
    }
    if (retry || discard) setTimeout(promptFailedTx, 0);
  }

  // ==================== TOAST, MODAL & CUSTOM CONFIRM ====================
  function showToast(message, type) {
    const container = $('toastContainer');
    const el = document.createElement('div');
    el.className = 'toast ' + (type || '');
    el.textContent = String(message || '');
    container.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3200);
  }

  let activeConfirmResolve = null;

  function showConfirmModal(opts) {
    return new Promise((resolve) => {
      if (activeConfirmResolve) {
        activeConfirmResolve(false);
        activeConfirmResolve = null;
      }
      activeConfirmResolve = resolve;

      const isDanger = !opts || opts.danger !== false;
      $('confirmTitle').textContent = (opts && opts.title) || 'Xác nhận';
      $('confirmMessage').textContent = (opts && opts.message) || '';
      $('btnConfirmCancel').textContent = (opts && opts.cancelText) || 'Hủy';
      $('btnConfirmOk').textContent = (opts && opts.confirmText) || (isDanger ? 'Xóa' : 'Đồng ý');
      $('btnConfirmOk').className = 'btn ' + (isDanger ? 'btn-danger' : 'btn-primary');

      const iconEl = $('confirmIcon');
      iconEl.className = 'confirm-icon' + (isDanger ? '' : ' primary');
      iconEl.textContent = isDanger ? '!' : '?';

      $('confirmBackdrop').classList.remove('hidden');
      setTimeout(() => $('btnConfirmOk').focus(), 30);
    });
  }

  function finishConfirmModal(result) {
    $('confirmBackdrop').classList.add('hidden');
    if (activeConfirmResolve) {
      const fn = activeConfirmResolve;
      activeConfirmResolve = null;
      fn(Boolean(result));
    }
  }

  function openModal(title, bodyHtml, onBind) {
    $('modalTitle').textContent = title;
    const body = $('modalBody');
    body.innerHTML = bodyHtml;
    $('modalBackdrop').classList.remove('hidden');
    if (typeof onBind === 'function') {
      onBind(body);
    }
  }

  function closeModal() {
    $('modalBackdrop').classList.add('hidden');
    $('modalBody').innerHTML = '';
  }

  // ==================== NAVIGATION & BANNER ====================
  function switchTab(tabName) {
    if (!TAB_TITLES[tabName]) return;
    state.activeTab = tabName;
    $('headerTitle').textContent = TAB_TITLES[tabName];

    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.dataset.tab === tabName);
    });

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.target === tabName);
    });

    if (tabName === 'overview') renderOverview();
    else if (tabName === 'deferred') renderDeferred();
    else if (tabName === 'goals') renderGoals();
    else if (tabName === 'settings') renderSettings();
    else if (tabName === 'entry') renderEntryFormState();
  }

  function updateConnectionBanner() {
    const banner = $('connectBanner');
    if (!banner) return;
    banner.classList.toggle('hidden', hasConnectionConfig());
  }

  // ==================== TAB 1: ENTRY (NHẬP) ====================
  function ensureValidEntrySelections() {
    const methods = state.data.paymentMethods;
    if (!methods.some((m) => m.id === state.entry.methodId)) {
      const cashMethod = methods.find((m) => {
        const ch = getChannelById(m.channelId);
        return ch && ch.kind === 'cash';
      });
      state.entry.methodId = (cashMethod || methods[0] || {}).id || '';
    }

    const members = getMembers();
    if (!members.length) {
      state.entry.owner = '';
      state.entry.transferFrom = '';
      state.entry.transferTo = '';
      return;
    }

    if (!members.some((m) => m.id === state.entry.owner)) {
      state.entry.owner = members[0].id;
    }
    if (!members.some((m) => m.id === state.entry.transferFrom)) {
      state.entry.transferFrom = members[0].id;
    }
    if (!members.some((m) => m.id === state.entry.transferTo) || state.entry.transferTo === state.entry.transferFrom) {
      const other = members.find((m) => m.id !== state.entry.transferFrom);
      state.entry.transferTo = other ? other.id : '';
    }
  }

  function renderEntryMembers() {
    const members = getMembers();
    const singleGroup = $('ownerSingleGroup');
    const fromSelect = $('txTransferFrom');
    const toSelect = $('txTransferTo');
    const needMoreHint = $('transferNeedMoreHint');
    const pickerRow = $('transferDirGroup').querySelector('.transfer-picker-row');

    if (!members.length) {
      singleGroup.innerHTML =
        '<div class="empty-hint">Chưa có thành viên nào. Bấm "+ Thêm người" ở trên để đặt tên thành viên.</div>';
    } else {
      singleGroup.innerHTML = members
        .map((m, idx) => {
          const isActive = m.id === state.entry.owner;
          const hex = getMemberColor(m, idx);
          const textHex = getSavedDarkMode() ? readableOnDark(hex) : hex;
          const styleAttr = isActive
            ? ' style="border-color:' + textHex + ';background:' + hexToRgba(hex, 0.14) + ';color:' + textHex + '"'
            : '';
          return (
            '<button type="button" class="pill-btn' +
            (isActive ? ' active' : '') +
            '" data-owner="' +
            escapeHtml(m.id) +
            '"' +
            styleAttr +
            '><span class="cat-chip-dot" style="background:' +
            hex +
            ';display:inline-block;margin-right:6px;vertical-align:middle"></span>' +
            escapeHtml(m.name) +
            '</button>'
          );
        })
        .join('');
    }

    const hasTwo = members.length >= 2;
    if (pickerRow) pickerRow.classList.toggle('hidden', !hasTwo);
    needMoreHint.classList.toggle('hidden', hasTwo);

    if (hasTwo) {
      const opts = members
        .map((m) => '<option value="' + escapeHtml(m.id) + '">' + escapeHtml(m.name) + '</option>')
        .join('');
      fromSelect.innerHTML = opts;
      toSelect.innerHTML = opts;
      fromSelect.value = state.entry.transferFrom;
      toSelect.value = state.entry.transferTo;
    }
  }

  function renderEntryFormState() {
    ensureValidEntrySelections();

    const type = state.entry.type;
    const amountCard = $('amountCard');
    amountCard.className = 'card amount-card type-' + type;

    document.querySelectorAll('[data-tx-type]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.txType === type);
    });

    const isTransfer = type === 'transfer';
    const isExpense = type === 'expense';

    $('ownerFieldLabel').textContent = isTransfer ? 'Chiều chuyển tiền' : 'Người thực hiện';
    $('ownerSingleGroup').classList.toggle('hidden', isTransfer);
    $('transferDirGroup').classList.toggle('hidden', !isTransfer);
    $('transferHint').classList.toggle('hidden', !isTransfer);

    renderEntryMembers();

    $('methodSection').classList.toggle('hidden', !isExpense);
    $('categorySection').classList.toggle('hidden', isTransfer);
    $('txEditBanner').classList.toggle('hidden', !state.entry.editId);
    $('btnSubmitTx').textContent = state.entry.editId ? 'Cập nhật giao dịch' : 'Lưu giao dịch';

    const cur = (state.data.config && state.data.config.displayCurrency) || 'VND';
    $('entryCurrencyLabel').textContent = cur === 'VND' ? '₫' : cur;

    if (isExpense) {
      renderPaymentMethodButtons();
      updateDeferredOptionsUI();
    }

    if (!isTransfer) {
      renderCategoryChips();
    }
  }

  function getPrimaryMethodForChannel(channelId) {
    return state.data.paymentMethods.find((m) => m.channelId === channelId) || null;
  }

  function ensureEntryMethodsFromChannels() {
    // Ensure every channel has a corresponding selectable entry method in state
    const existingByCh = new Set(state.data.paymentMethods.map((m) => m.channelId));
    for (const ch of state.data.channels) {
      if (!existingByCh.has(ch.id)) {
        state.data.paymentMethods.push({
          id: 'pm_auto_' + ch.id,
          label: ch.name,
          channelId: ch.id,
          installments: 1,
          rateMode: ch.kind === 'cash' ? 'zero' : 'default',
          customRate: 0
        });
      }
    }
  }

  function renderPaymentMethodButtons() {
    ensureEntryMethodsFromChannels();
    const grid = $('methodGrid');
    const channels = state.data.channels;
    if (!channels.length) {
      grid.innerHTML = '<div class="empty-hint">Chưa có phương thức thanh toán.</div>';
      return;
    }

    const kindSubs = {
      cash: 'Tiền mặt / CK',
      spaylater: 'SPayLater',
      credit_card: 'Thẻ tín dụng'
    };

    grid.innerHTML = channels
      .map((ch) => {
        const pm = getPrimaryMethodForChannel(ch.id);
        const pmId = pm ? pm.id : 'pm_auto_' + ch.id;
        const isActive = pmId === state.entry.methodId;
        const sub =
          ch.kind === 'cash'
            ? kindSubs.cash
            : (pm && pm.installments > 1 ? pm.installments + ' kỳ · ' : '') +
              (pm && pm.rateMode === 'zero' ? '0% lãi' : kindSubs[ch.kind] || '');
        return (
          '<button type="button" class="method-pill' +
          (isActive ? ' active' : '') +
          '" data-method-id="' +
          escapeHtml(pmId) +
          '">' +
          '<span class="mp-label">' +
          escapeHtml(ch.name) +
          '</span>' +
          '<span class="mp-sub">' +
          escapeHtml(sub) +
          '</span>' +
          '</button>'
        );
      })
      .join('');
  }

  function applyMethodDefaults(methodId) {
    const method = getMethodById(methodId);
    const channel = method ? getChannelById(method.channelId) : null;
    state.entry.methodId = methodId;

    if (!channel || channel.kind === 'cash') {
      state.entry.oldDebt = false;
      $('txOldDebtToggle').checked = false;
      $('txInstallments').value = '1';
      $('txMonthlyRatePct').value = '0';
      $('txMonthlyRatePct').disabled = false;
    } else {
      const inst = Math.max(1, Number(method.installments) || 1);
      $('txInstallments').value = String(inst);

      if (state.entry.oldDebt || method.rateMode === 'zero') {
        $('txMonthlyRatePct').value = '0';
      } else {
        const rate = resolveMethodRate(method, channel, inst);
        $('txMonthlyRatePct').value = formatRatePct(rate);
      }
      $('txMonthlyRatePct').disabled = Boolean(state.entry.oldDebt);
      if (state.entry.oldDebt) {
        syncOldDebtDateFromDueMonth();
      }
    }

    renderPaymentMethodButtons();
    updateDeferredOptionsUI();
  }

  function updateDeferredOptionsUI() {
    const method = getMethodById(state.entry.methodId);
    const channel = method ? getChannelById(method.channelId) : null;
    const isDeferred = Boolean(channel && channel.kind !== 'cash');

    $('selectedChannelMeta').textContent = channel
      ? isDeferred
        ? 'Chốt ngày ' + channel.cutoffDay
        : 'Trừ tiền mặt ngay'
      : '';

    $('deferredOptionsBox').classList.toggle('hidden', !isDeferred);
    if (!isDeferred) return;

    const oldDebt = Boolean(state.entry.oldDebt);
    $('txOldDebtToggle').checked = oldDebt;
    $('oldDebtMonthRow').classList.toggle('hidden', !oldDebt);

    const rateInput = $('txMonthlyRatePct');
    if (oldDebt) {
      rateInput.value = '0';
      rateInput.disabled = true;
    } else {
      rateInput.disabled = false;
    }

    updateSchedulePreview();
  }

  function syncOldDebtDateFromDueMonth() {
    const method = getMethodById(state.entry.methodId);
    const channel = method ? getChannelById(method.channelId) : null;
    if (!channel || channel.kind === 'cash') return;

    const dueMonth = $('txOldDebtDueMonth').value || getCurrentMonthStr();
    const offset = Number(channel.dueMonthOffset) || 0;
    const backMonth = addMonthsYM(dueMonth, -offset);
    // Day 01 is always <= cutoffDay (1..31), so firstBillMonth resolves exactly to dueMonth
    $('txDate').value = backMonth + '-01';
    updateSchedulePreview();
  }

  function updateSchedulePreview() {
    const preview = $('txSchedulePreview');
    const method = getMethodById(state.entry.methodId);
    const channel = method ? getChannelById(method.channelId) : null;
    if (!channel || channel.kind === 'cash') {
      preview.innerHTML = '';
      return;
    }

    const amount = parseVndInput($('txAmount').value);
    const dateStr = $('txDate').value || getTodayStr();
    const installments = Math.max(1, Math.min(60, parseInt($('txInstallments').value, 10) || 1));
    const rate = state.entry.oldDebt ? 0 : parseRatePctInput($('txMonthlyRatePct').value) / 100;
    const sched = calcBillingSchedule(dateStr, amount, installments, rate, channel);

    const totalInterest = rate === 0 ? 0 : Math.round(amount * rate * sched.installments);
    const totalPay = amount + totalInterest;
    const periodText =
      sched.installments === 1
        ? formatMonthVN(sched.firstBillMonth)
        : formatMonthVN(sched.firstBillMonth) + ' → ' + formatMonthVN(sched.lastBillMonth);

    preview.innerHTML =
      '<div class="preview-row"><span>Kỳ sao kê</span><strong>' +
      escapeHtml(periodText) +
      '</strong></div>' +
      '<div class="preview-row"><span>Trả mỗi tháng (' +
      sched.installments +
      ' kỳ)</span><strong>' +
      escapeHtml(formatVnd(sched.monthlyPayment)) +
      '</strong></div>' +
      '<div class="preview-row"><span>Tổng phải trả</span><strong>' +
      escapeHtml(formatVnd(totalPay)) +
      '</strong></div>' +
      '<div class="preview-row"><span>Tổng lãi dự kiến</span><strong>' +
      escapeHtml(formatVnd(totalInterest)) +
      (rate === 0 ? ' (0%)' : '') +
      '</strong></div>' +
      (amount > 0
        ? renderPurchaseImpactHtml(
            computePurchaseImpact(
              {
                id: '__preview__',
                type: 'expense',
                channel: channel.id,
                amount,
                ...sched,
                createdAt:
                  (state.data.transactions.find((t) => t.id === state.entry.editId) || {}).createdAt || getNowStr()
              },
              state.entry.editId
            )
          )
        : '');
  }

  const CAT_COLOR_PRESETS = [
    '#dc2626',
    '#ea580c',
    '#d97706',
    '#eab308',
    '#059669',
    '#0f766e',
    '#0891b2',
    '#2563eb',
    '#4f46e5',
    '#7c3aed',
    '#db2777',
    '#64748b'
  ];

  function isValidHexColor(c) {
    return /^#[0-9a-fA-F]{6}$/.test(String(c || '').trim());
  }

  function hsvToHex(h, s, v) {
    const hue = ((h % 360) + 360) % 360;
    const c = v * s;
    const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = v - c;
    let r = 0, g = 0, b = 0;
    if (hue < 60) { r = c; g = x; b = 0; }
    else if (hue < 120) { r = x; g = c; b = 0; }
    else if (hue < 180) { r = 0; g = c; b = x; }
    else if (hue < 240) { r = 0; g = x; b = c; }
    else if (hue < 300) { r = x; g = 0; b = c; }
    else { r = c; g = 0; b = x; }
    const toHex = (n) => Math.round((n + m) * 255).toString(16).padStart(2, '0');
    return '#' + toHex(r) + toHex(g) + toHex(b);
  }

  function hexToHsv(hex) {
    if (!isValidHexColor(hex)) return { h: 210, s: 0.7, v: 0.6 };
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === r) h = 60 * (((g - b) / d) % 6);
      else if (max === g) h = 60 * ((b - r) / d + 2);
      else h = 60 * ((r - g) / d + 4);
    }
    if (h < 0) h += 360;
    const s = max === 0 ? 0 : d / max;
    return { h, s, v: max };
  }

  function shadeHex(hex, darkenRatio) {
    if (!isValidHexColor(hex)) return '#0f2544';
    const f = Math.max(0, 1 - darkenRatio);
    const r = Math.round(parseInt(hex.slice(1, 3), 16) * f);
    const g = Math.round(parseInt(hex.slice(3, 5), 16) * f);
    const b = Math.round(parseInt(hex.slice(5, 7), 16) * f);
    return '#' + [r, g, b].map((n) => Math.min(255, Math.max(0, n)).toString(16).padStart(2, '0')).join('');
  }

  function tintHex(hex, whiteRatio) {
    if (!isValidHexColor(hex)) return '#f3f6f9';
    const r = Math.round(parseInt(hex.slice(1, 3), 16) * (1 - whiteRatio) + 255 * whiteRatio);
    const g = Math.round(parseInt(hex.slice(3, 5), 16) * (1 - whiteRatio) + 255 * whiteRatio);
    const b = Math.round(parseInt(hex.slice(5, 7), 16) * (1 - whiteRatio) + 255 * whiteRatio);
    return '#' + [r, g, b].map((n) => Math.min(255, Math.max(0, n)).toString(16).padStart(2, '0')).join('');
  }

  function getRecentColors() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.RECENT_COLORS);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter((c) => isValidHexColor(c)).map((c) => c.toLowerCase());
    } catch (_) {
      return [];
    }
  }

  function pushRecentColor(hex) {
    if (!isValidHexColor(hex)) return getRecentColors();
    const norm = hex.toLowerCase();
    const next = [norm, ...getRecentColors().filter((c) => c !== norm)].slice(0, 8);
    localStorage.setItem(STORAGE_KEYS.RECENT_COLORS, JSON.stringify(next));
    return next;
  }

  function mountGradientColorPicker(containerEl, opts) {
    if (!containerEl) return null;
    const onChange = opts && typeof opts.onChange === 'function' ? opts.onChange : () => {};
    const onCommit = opts && typeof opts.onCommit === 'function' ? opts.onCommit : null;
    let currentHex = isValidHexColor(opts && opts.initialHex) ? opts.initialHex.toLowerCase() : '#1e3a5f';
    let hsv = hexToHsv(currentHex);

    containerEl.innerHTML =
      '<div class="grad-picker">' +
      '<div class="grad-sv-wrap">' +
      '<canvas class="grad-sv-canvas" width="320" height="142"></canvas>' +
      '<div class="grad-sv-thumb"></div>' +
      '</div>' +
      '<div class="grad-hue-wrap">' +
      '<div class="grad-hue-thumb"></div>' +
      '</div>' +
      '<div class="grad-preview-row">' +
      '<div class="grad-preview-pill">Màu đã chọn</div>' +
      '<input type="text" class="input grad-hex-input" maxlength="7" aria-label="Mã màu HEX">' +
      '</div>' +
      '<div class="grad-recent-wrap hidden">' +
      '<span class="grad-recent-label">Màu đã chọn trước đó</span>' +
      '<div class="cat-color-grid"></div>' +
      '</div>' +
      '</div>';

    const svWrap = containerEl.querySelector('.grad-sv-wrap');
    const canvas = containerEl.querySelector('.grad-sv-canvas');
    const svThumb = containerEl.querySelector('.grad-sv-thumb');
    const hueWrap = containerEl.querySelector('.grad-hue-wrap');
    const hueThumb = containerEl.querySelector('.grad-hue-thumb');
    const previewPill = containerEl.querySelector('.grad-preview-pill');
    const hexInput = containerEl.querySelector('.grad-hex-input');
    const recentWrap = containerEl.querySelector('.grad-recent-wrap');
    const recentGrid = containerEl.querySelector('.cat-color-grid');
    const ctx = canvas.getContext('2d');

    function renderRecentSwatches() {
      const recents = getRecentColors();
      recentWrap.classList.toggle('hidden', recents.length === 0);
      recentGrid.innerHTML = recents
        .map(
          (hex) =>
            '<button type="button" class="cat-swatch' +
            (hex === currentHex ? ' active' : '') +
            '" data-gp-swatch="' +
            hex +
            '" style="background:' +
            hex +
            '" aria-label="Màu trước đó ' +
            hex +
            '"></button>'
        )
        .join('');
    }

    function drawSvCanvas() {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const pureHue = hsvToHex(hsv.h, 1, 1);
      ctx.fillStyle = pureHue;
      ctx.fillRect(0, 0, w, h);

      const gradWhite = ctx.createLinearGradient(0, 0, w, 0);
      gradWhite.addColorStop(0, '#ffffff');
      gradWhite.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gradWhite;
      ctx.fillRect(0, 0, w, h);

      const gradBlack = ctx.createLinearGradient(0, 0, 0, h);
      gradBlack.addColorStop(0, 'rgba(0,0,0,0)');
      gradBlack.addColorStop(1, '#000000');
      ctx.fillStyle = gradBlack;
      ctx.fillRect(0, 0, w, h);
    }

    function renderUI(emit) {
      currentHex = hsvToHex(hsv.h, hsv.s, hsv.v);
      drawSvCanvas();

      svThumb.style.left = (hsv.s * 100).toFixed(2) + '%';
      svThumb.style.top = ((1 - hsv.v) * 100).toFixed(2) + '%';
      svThumb.style.background = currentHex;

      const huePct = (hsv.h / 360) * 100;
      hueThumb.style.left = huePct.toFixed(2) + '%';
      hueThumb.style.background = hsvToHex(hsv.h, 1, 1);

      const dark = shadeHex(currentHex, 0.22);
      previewPill.style.background = 'linear-gradient(135deg,' + currentHex + ' 0%,' + dark + ' 100%)';
      previewPill.textContent = currentHex.toUpperCase();
      if (document.activeElement !== hexInput) {
        hexInput.value = currentHex.toUpperCase();
      }

      renderRecentSwatches();
      if (emit) onChange(currentHex);
    }

    function commitCurrent() {
      if (onCommit) {
        onCommit(currentHex);
        renderRecentSwatches();
      }
    }

    function updateSvFromPointer(ev) {
      const rect = svWrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = Math.min(rect.width, Math.max(0, ev.clientX - rect.left));
      const y = Math.min(rect.height, Math.max(0, ev.clientY - rect.top));
      hsv.s = x / rect.width;
      hsv.v = 1 - y / rect.height;
      renderUI(true);
    }

    function updateHueFromPointer(ev) {
      const rect = hueWrap.getBoundingClientRect();
      if (!rect.width) return;
      const x = Math.min(rect.width, Math.max(0, ev.clientX - rect.left));
      hsv.h = (x / rect.width) * 359.9;
      renderUI(true);
    }

    let draggingSv = false;
    svWrap.addEventListener('pointerdown', (ev) => {
      draggingSv = true;
      svWrap.setPointerCapture(ev.pointerId);
      updateSvFromPointer(ev);
    });
    svWrap.addEventListener('pointermove', (ev) => {
      if (draggingSv) updateSvFromPointer(ev);
    });
    svWrap.addEventListener('pointerup', () => {
      if (draggingSv) {
        draggingSv = false;
        commitCurrent();
      }
    });
    svWrap.addEventListener('pointercancel', () => {
      draggingSv = false;
    });

    let draggingHue = false;
    hueWrap.addEventListener('pointerdown', (ev) => {
      draggingHue = true;
      hueWrap.setPointerCapture(ev.pointerId);
      updateHueFromPointer(ev);
    });
    hueWrap.addEventListener('pointermove', (ev) => {
      if (draggingHue) updateHueFromPointer(ev);
    });
    hueWrap.addEventListener('pointerup', () => {
      if (draggingHue) {
        draggingHue = false;
        commitCurrent();
      }
    });
    hueWrap.addEventListener('pointercancel', () => {
      draggingHue = false;
    });

    hexInput.addEventListener('input', () => {
      let val = hexInput.value.trim();
      if (val && !val.startsWith('#')) val = '#' + val;
      if (isValidHexColor(val)) {
        hsv = hexToHsv(val);
        renderUI(true);
        commitCurrent();
      }
    });

    containerEl.addEventListener('click', (ev) => {
      const sw = ev.target.closest('[data-gp-swatch]');
      if (!sw) return;
      hsv = hexToHsv(sw.dataset.gpSwatch);
      renderUI(true);
      commitCurrent();
    });

    renderUI(false);

    return {
      getHex: () => currentHex,
      setHex: (hex) => {
        if (!isValidHexColor(hex)) return;
        hsv = hexToHsv(hex);
        renderUI(false);
      },
      refreshRecents: renderRecentSwatches
    };
  }

  function getCategoryColor(cat, fallbackIdx) {
    if (cat && isValidHexColor(cat.color)) return cat.color.toLowerCase();
    const idx = Number.isFinite(fallbackIdx) ? fallbackIdx : 0;
    return CAT_COLOR_PRESETS[Math.abs(idx) % CAT_COLOR_PRESETS.length];
  }

  function renderCategoryChips() {
    const container = $('categoryChips');
    const type = state.entry.type;
    const isIncome = type === 'income';
    const typeLabel = isIncome ? 'Thu' : 'Chi';
    const colorClass = isIncome ? 'cat-income' : 'cat-expense';

    $('categorySectionLabel').textContent = 'Danh mục ' + typeLabel;
    $('btnQuickAddCategory').textContent = '+ Thêm mục ' + typeLabel;

    const activeCats = state.data.categories.filter((c) => c.type === type && c.active !== false);

    // Clear selection if selected category doesn't belong to current type
    if (state.entry.categoryId && !activeCats.some((c) => c.id === state.entry.categoryId)) {
      state.entry.categoryId = '';
    }

    if (!activeCats.length) {
      container.classList.remove('two-rows');
      container.innerHTML =
        '<div class="empty-hint">Chưa có danh mục ' +
        typeLabel +
        ' nào. Bấm "+ Thêm mục ' +
        typeLabel +
        '" ở trên để tạo riêng cho mục ' +
        typeLabel +
        '.</div>';
      return;
    }

    container.classList.toggle('two-rows', activeCats.length > 4);

    const chips = [
      '<button type="button" class="cat-chip ' +
        colorClass +
        (!state.entry.categoryId ? ' active' : '') +
        '" data-cat-id="">Không chọn</button>'
    ];

    activeCats.forEach((c, idx) => {
      const isSelected = state.entry.categoryId === c.id;
      const hex = getCategoryColor(c, idx);
      const activeStyle = isSelected ? ' style="background:' + hex + ';border-color:' + hex + ';color:#ffffff"' : '';
      chips.push(
        '<button type="button" class="cat-chip ' +
          colorClass +
          (isSelected ? ' active' : '') +
          '" data-cat-id="' +
          escapeHtml(c.id) +
          '"' +
          activeStyle +
          '><span class="cat-chip-dot" style="background:' +
          hex +
          '"></span>' +
          escapeHtml(c.name) +
          '</button>'
      );
    });

    container.innerHTML = chips.join('');
  }

  function resetEntryForm() {
    state.entry.editId = '';
    state.entry.oldDebt = false;
    state.entry.categoryId = '';
    $('txEditId').value = '';
    $('txAmount').value = '';
    $('txNote').value = '';
    $('txDate').value = getTodayStr();
    $('txOldDebtToggle').checked = false;
    $('txOldDebtDueMonth').value = getCurrentMonthStr();

    ensureValidEntrySelections();
    applyMethodDefaults(state.entry.methodId);
    renderEntryFormState();
  }

  async function handleSubmitTransaction(e) {
    e.preventDefault();

    if (!hasConnectionConfig()) {
      showToast('Vui lòng kết nối URL Web App và mã PIN ở tab Setting trước.', 'error');
      switchTab('settings');
      return;
    }

    const amount = parseVndInput($('txAmount').value);
    if (amount <= 0) {
      showToast('Vui lòng nhập số tiền lớn hơn 0.', 'error');
      $('txAmount').focus();
      return;
    }

    const date = $('txDate').value || getTodayStr();
    const type = state.entry.type;
    const note = $('txNote').value.trim();

    let owner = state.entry.owner;
    let toOwner = '';
    let channelId = '';
    let methodId = '';
    let categoryId = '';
    let installments = 1;
    let monthlyRate = 0;

    if (type === 'transfer') {
      owner = state.entry.transferFrom;
      toOwner = state.entry.transferTo;
      if (!owner || !toOwner || owner === toOwner) {
        showToast('Vui lòng chọn 2 thành viên khác nhau để chuyển tiền (hoặc thêm người trước).', 'error');
        return;
      }
      const cashCh = getDefaultCashChannel();
      channelId = cashCh ? cashCh.id : 'ch_cash';
    } else if (type === 'income') {
      if (!owner) {
        showToast('Vui lòng bấm "+ Thêm người" để chọn người thực hiện.', 'error');
        return;
      }
      const cashCh = getDefaultCashChannel();
      channelId = cashCh ? cashCh.id : 'ch_cash';
      categoryId = state.entry.categoryId || '';
    } else if (type === 'expense') {
      if (!owner) {
        showToast('Vui lòng bấm "+ Thêm người" để chọn người thực hiện.', 'error');
        return;
      }
      const method = getMethodById(state.entry.methodId);
      const channel = method ? getChannelById(method.channelId) : getDefaultCashChannel();
      channelId = channel ? channel.id : 'ch_cash';
      methodId = method ? method.id : '';
      categoryId = state.entry.categoryId || '';

      if (channel && channel.kind !== 'cash') {
        installments = Math.max(1, Math.min(60, parseInt($('txInstallments').value, 10) || 1));
        // Strictly lock rate = 0 for old debt
        monthlyRate = state.entry.oldDebt ? 0 : parseRatePctInput($('txMonthlyRatePct').value) / 100;
      }
    }

    const isEdit = Boolean(state.entry.editId);
    const editTargetId = state.entry.editId || '';
    const chObj = getChannelById(channelId);
    const schedule =
      type === 'expense' && chObj && chObj.kind !== 'cash'
        ? calcBillingSchedule(date, amount, installments, monthlyRate, chObj)
        : { installments: 1, monthlyRate: 0, firstBillMonth: '', lastBillMonth: '', monthlyPayment: 0 };

    const existingTx = isEdit ? state.data.transactions.find((t) => t.id === editTargetId) : null;
    const optimisticId = isEdit ? editTargetId : makeTempId('tx');

    const optimisticTx = {
      id: optimisticId,
      date,
      type,
      amount,
      owner,
      toOwner,
      categoryId,
      methodId,
      channel: channelId,
      installments: schedule.installments,
      monthlyRate: schedule.monthlyRate,
      firstBillMonth: schedule.firstBillMonth,
      lastBillMonth: schedule.lastBillMonth,
      monthlyPayment: schedule.monthlyPayment,
      note,
      billMonthRef: '',
      createdAt: existingTx ? existingTx.createdAt : getNowStr()
    };

    // Optimistic UI: update immediately (0ms!)
    if (isEdit) {
      const idx = state.data.transactions.findIndex((t) => t.id === optimisticId);
      if (idx !== -1) state.data.transactions[idx] = optimisticTx;
      else state.data.transactions.push(optimisticTx);
      showToast('Đã cập nhật giao dịch.', 'success');
    } else {
      state.data.transactions.push(optimisticTx);
      showToast('Đã lưu giao dịch mới.', 'success');
    }

    saveCachedData();
    const savedDateYM = date.slice(0, 7) || getCurrentMonthStr();
    const wasExpense = type === 'expense';
    if (window.PupiMotion) {
      window.PupiMotion.celebrate(type, amount);
    }
    resetEntryForm();
    renderOverview();
    renderDeferred();

    if (wasExpense) {
      const postAlerts = evaluateFinancialAlerts(savedDateYM, computeBalances(), computeMonthSummary(savedDateYM));
      if (postAlerts.length > 0) {
        const topAlert = postAlerts[0];
        setTimeout(() => {
          showToast(topAlert.title + ' — ' + topAlert.detail, topAlert.level === 'danger' ? 'error' : 'warning');
        }, 450);
      }
    }

    // Background sync to Google Sheets
    if (!isEdit) {
      enqueueAddTx(optimisticTx);
      return;
    }
    enqueueBackgroundWrite(
      async () => {
        const payload = {
          id: resolveServerId(editTargetId),
          date,
          type,
          amount,
          owner: resolveServerId(owner),
          toOwner: toOwner ? resolveServerId(toOwner) : '',
          categoryId: categoryId ? resolveServerId(categoryId) : '',
          methodId: methodId ? resolveServerId(methodId) : '',
          channel: resolveServerId(channelId),
          installments,
          monthlyRate,
          note,
          createdAt: optimisticTx.createdAt
        };
        const data = await apiCall('updateTransaction', payload);
        if (data.transaction && !deletedTxIds.has(optimisticId)) upsertTx(data.transaction, optimisticId);
      },
      () => {
        restoreListItem('transactions', existingTx ? [existingTx] : [], optimisticId);
      }
    );
  }

  function startEditTransaction(txId) {
    const tx = state.data.transactions.find((t) => t.id === txId);
    if (!tx) return;

    if (tx.type === 'bill_pay') {
      openBillPayModal({
        editTx: tx,
        channelId: tx.channel,
        billMonthRef: tx.billMonthRef,
        suggestedAmount: tx.amount
      });
      return;
    }

    state.entry.editId = tx.id;
    state.entry.type = tx.type;
    state.entry.categoryId = tx.categoryId || '';
    state.entry.oldDebt = false;

    if (tx.type === 'transfer') {
      state.entry.transferFrom = tx.owner || '';
      state.entry.transferTo = tx.toOwner || '';
    } else {
      state.entry.owner = tx.owner || '';
    }

    $('txEditId').value = tx.id;
    $('txAmount').value = formatNumberDots(tx.amount);
    $('txDate').value = tx.date || getTodayStr();
    $('txNote').value = tx.note || '';

    if (tx.type === 'expense') {
      if (tx.methodId && getMethodById(tx.methodId)) {
        state.entry.methodId = tx.methodId;
      } else {
        const fallbackMethod = state.data.paymentMethods.find((m) => m.channelId === tx.channel);
        if (fallbackMethod) state.entry.methodId = fallbackMethod.id;
      }
      $('txInstallments').value = String(tx.installments || 1);
      $('txMonthlyRatePct').value = formatRatePct(tx.monthlyRate || 0);
      $('txMonthlyRatePct').disabled = false;
    }

    switchTab('entry');
    renderEntryFormState();
    updateSchedulePreview();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleDeleteTransaction(txId) {
    const ok = await showConfirmModal({
      title: 'Xóa giao dịch?',
      message: 'Giao dịch này sẽ bị xóa khỏi sổ Google Sheets và cập nhật lại số dư ngay lập tức.',
      confirmText: 'Xóa ngay',
      danger: true
    });
    if (!ok) return;

    const snapshot = state.data.transactions.slice();
    const realTxId = resolveServerId(txId);
    deletedTxIds.add(txId);
    state.data.transactions = state.data.transactions.filter((t) => t.id !== txId && t.id !== realTxId);
    saveCachedData();
    renderOverview();
    renderDeferred();
    showToast('Đã xóa giao dịch.', 'success');

    enqueueBackgroundWrite(
      async () => {
        const serverId = resolveServerId(txId);
        // Its add never reached the server, so there is nothing to delete there
        if (String(serverId).startsWith('tmp_')) return;
        await apiCall('deleteTransaction', { id: serverId });
      },
      () => {
        deletedTxIds.delete(txId);
        restoreListItem('transactions', snapshot, txId);
      }
    );
  }

  // ==================== TAB 2: OVERVIEW (TỔNG QUAN) ====================
  function renderOverview() {
    $('overviewMonthPicker').value = state.overview.month;

    const balances = computeBalances();
    const totalDebt = computeTotalDeferredDebt();
    const members = getMembers();

    $('ovTotalBalance').textContent = formatVnd(balances.total);
    $('ovTotalDeferredDebt').textContent = formatVnd(totalDebt);

    const grid = $('ovMembersBalanceGrid');
    if (!members.length) {
      grid.innerHTML =
        '<div class="balance-empty-members">Chưa có thành viên nào. Vào tab Setting hoặc Nhập để thêm thành viên.</div>';
    } else {
      grid.innerHTML = members
        .map((m, idx) => {
          const bal = balances.byMember[m.id] || 0;
          return (
            '<div class="balance-person">' +
            '<span class="person-tag" style="' +
            memberTagStyle(m, idx) +
            '">' +
            escapeHtml(m.name) +
            '</span>' +
            '<strong>' +
            escapeHtml(formatVnd(bal)) +
            '</strong>' +
            '</div>'
          );
        })
        .join('');
    }

    const summary = computeMonthSummary(state.overview.month);
    $('ovMonthIncome').textContent = formatVnd(summary.income);
    $('ovMonthExpense').textContent = formatVnd(summary.cashExpense);
    if ($('ovMonthProjected')) {
      $('ovMonthProjected').textContent = formatVnd(summary.projectedExpense);
    }
    if ($('ovMonthProjectedSub')) {
      const parts = [];
      if (summary.billExpense > 0) parts.push('Sao kê ' + formatVnd(summary.billExpense));
      if (summary.fixedCostTotal > 0) parts.push('Cố định ' + formatVnd(summary.fixedCostTotal));
      if (summary.loanBorrowDue > 0) parts.push('Nợ ' + formatVnd(summary.loanBorrowDue));
      $('ovMonthProjectedSub').textContent = parts.join(' · ');
    }
    $('ovMonthNet').textContent = (summary.net >= 0 ? '+' : '') + formatVnd(summary.net);

    renderSmartAlerts(state.overview.month, balances, summary);

    if (state.overview.selectedDate && !state.overview.selectedDate.startsWith(state.overview.month)) {
      state.overview.selectedDate = '';
    }

    renderDailyAnalytics(state.overview.month, summary.transactions);
    renderCategoryBreakdown(summary);
    renderTrend6Chart(state.overview.month);
    renderMemberCompareDashboard(summary);
    renderPaymentMixDashboard(summary);
    renderWeekdayPatternDashboard(state.overview.month, summary.transactions);
    renderTopExpensesAndBurnRateDashboard(state.overview.month, summary);
    renderFutureForecastDashboard(balances);
    renderOverviewTxList(summary.transactions, summary.billItems);
    renderYearOverview();
    applyDashboardLayout();
  }

  // ==================== BUDGET PLAN, SMART ALERTS & FUTURE FORECAST ====================
  function getBudgetPlan() {
    const cfg = state.data.config || {};
    let fixedIncome = Math.max(0, Math.round(Number(cfg.fixedMonthlyIncome) || 0));
    let fixedExpense = Math.max(0, Math.round(Number(cfg.fixedMonthlyExpense) || 0));
    let warnPct = Math.round(Number(cfg.budgetWarnPct) || 0);

    try {
      const localRaw = localStorage.getItem(STORAGE_KEYS.BUDGET_PLAN);
      if (localRaw) {
        const localPlan = JSON.parse(localRaw);
        if (fixedIncome === 0 && localPlan && Number(localPlan.fixedMonthlyIncome) > 0) {
          fixedIncome = Math.round(Number(localPlan.fixedMonthlyIncome));
        }
        if (fixedExpense === 0 && localPlan && Number(localPlan.fixedMonthlyExpense) > 0) {
          fixedExpense = Math.round(Number(localPlan.fixedMonthlyExpense));
        }
        if (!warnPct && localPlan && Number(localPlan.budgetWarnPct) > 0) {
          warnPct = Math.round(Number(localPlan.budgetWarnPct));
        }
      }
    } catch (_) {
      // ignore local parse errors
    }

    if (!warnPct || warnPct < 10 || warnPct > 100) warnPct = 80;
    return {
      fixedMonthlyIncome: fixedIncome,
      fixedMonthlyExpense: fixedExpense,
      budgetWarnPct: warnPct
    };
  }

  function evaluateFinancialAlerts(ymStr, balances, summary) {
    const alerts = [];
    const plan = getBudgetPlan();
    const fixedInc = plan.fixedMonthlyIncome;
    const warnPct = plan.budgetWarnPct;
    const baselineInc = Math.max(summary.income, fixedInc);

    if (balances.total < 0) {
      alerts.push({
        level: 'danger',
        title: 'Cảnh báo: Số dư tiền mặt đang âm ' + formatVnd(balances.total),
        detail: 'Bạn đang chi tiêu vượt quá số tiền mặt/CK hiện có.'
      });
    } else if (balances.total === 0 && summary.income === 0 && fixedInc === 0 && summary.expense > 0) {
      alerts.push({
        level: 'danger',
        title: 'Chưa có nguồn thu hoặc số dư nhưng đã chi ' + formatVnd(summary.expense),
        detail: 'Cẩn thận hụt tiền — hãy nhập số dư đầu kỳ hoặc Thu nhập cố định trong Setting.'
      });
    }

    if (baselineInc > 0 && summary.expense > baselineInc) {
      alerts.push({
        level: 'danger',
        title: 'Chi tiêu đã vượt thu nhập tháng!',
        detail:
          'Đã chi ' +
          formatVnd(summary.expense) +
          ' / nguồn thu ' +
          formatVnd(baselineInc) +
          ' (vượt ' +
          formatVnd(summary.expense - baselineInc) +
          ').'
      });
    } else if (baselineInc > 0 && summary.expense > 0) {
      const usedPct = Math.round((summary.expense / baselineInc) * 100);
      if (usedPct >= warnPct) {
        alerts.push({
          level: 'warning',
          title: 'Sắp chạm giới hạn chi tiêu (' + usedPct + '% thu nhập)',
          detail:
            'Đã chi ' +
            formatVnd(summary.expense) +
            ' / ' +
            formatVnd(baselineInc) +
            '. Còn lại ' +
            formatVnd(Math.max(0, baselineInc - summary.expense)) +
            ' trong tháng.'
        });
      }
    }

    const curYM = getCurrentMonthStr();
    if (ymStr === curYM) {
      const next2 = compute12MonthSchedule(curYM, 'all').slice(0, 2);
      const overdueTotal = computeOverdueTotal(curYM, 'all');
      if (overdueTotal > 0) {
        alerts.push({
          level: 'warning',
          title: 'Có nợ trả sau quá hạn: ' + formatVnd(overdueTotal),
          detail: 'Xem các kỳ "Quá hạn" ở đầu Lịch sao kê trong tab Trả sau.'
        });
      }
      const dueSoon =
        overdueTotal + (next2[0] ? next2[0].remaining : 0) + (next2[1] ? next2[1].remaining : 0);
      if (dueSoon > 0 && dueSoon > Math.max(0, balances.total) + fixedInc) {
        alerts.push({
          level: 'warning',
          title: 'Áp lực trả sau 2 tháng tới: ' + formatVnd(dueSoon),
          detail: 'Tổng kỳ sao kê sắp đến hạn đang lớn hơn tiền mặt + thu nhập cố định hiện tại.'
        });
      }
    }

    return alerts;
  }

  function renderSmartAlerts(ymStr, balances, summary) {
    const wrap = $('ovSmartAlerts');
    if (!wrap) return;
    const alerts = evaluateFinancialAlerts(ymStr, balances, summary);

    if (!alerts.length) {
      wrap.classList.add('hidden');
      wrap.innerHTML = '';
      if (window.PupiMotion) window.PupiMotion.updateOverviewMood('good');
      return;
    }

    if (window.PupiMotion) {
      const hasDanger = alerts.some((a) => a.level === 'danger');
      window.PupiMotion.updateOverviewMood(hasDanger ? 'danger' : 'warn');
    }

    wrap.classList.remove('hidden');
    wrap.innerHTML = alerts
      .map(
        (a) =>
          '<div class="alert-pill ' +
          escapeHtml(a.level) +
          '"><strong>' +
          escapeHtml(a.title) +
          '</strong><span>' +
          escapeHtml(a.detail) +
          '</span></div>'
      )
      .join('');
  }

  function computeMonthlyCashExpense(ymStr) {
    let total = 0;
    for (const tx of state.data.transactions) {
      if (tx.type !== 'expense' || !tx.date || !tx.date.startsWith(ymStr)) continue;
      if (!tx.firstBillMonth) {
        total += Math.round(Number(tx.amount) || 0);
      }
    }
    return total;
  }

  // Expected monthly income: the fixed amount from Setting, or the recent average if unset
  function computeProjectedIncome(plan, curYM) {
    if (plan.fixedMonthlyIncome > 0) return { income: plan.fixedMonthlyIncome, source: 'dự thu cố định' };
    const recentInc = [];
    for (let i = 0; i < 3; i++) {
      const s = computeMonthSummary(addMonthsYM(curYM, -i));
      if (s.income > 0) recentInc.push(s.income);
    }
    if (!recentInc.length) return { income: 0, source: 'dự thu cố định' };
    return {
      income: Math.round(recentInc.reduce((a, b) => a + b, 0) / recentInc.length),
      source: 'TB thu ' + recentInc.length + ' tháng gần đây'
    };
  }

  // For each month the new purchase is billed: what is already due, the new total and what is left
  function computePurchaseImpact(candidateTx, editId) {
    const baseTxs = state.data.transactions.filter((t) => !editId || t.id !== editId);
    const withNew = baseTxs.concat(candidateTx);
    const plan = getBudgetPlan();
    const effectiveLiving = getEffectiveFixedMonthlyExpense(plan);
    const projected = computeProjectedIncome(plan, getCurrentMonthStr());
    const months = [];
    for (let ym = candidateTx.firstBillMonth; ym <= candidateTx.lastBillMonth; ym = addMonthsYM(ym, 12)) {
      const before = compute12MonthSchedule(ym, 'all', baseTxs);
      const after = compute12MonthSchedule(ym, 'all', withNew);
      after.forEach((m, i) => {
        if (m.ym > candidateTx.lastBillMonth || isPaidBeforeEntry(candidateTx, m.ym)) return;
        const loanDues = computeLoanDuesForMonth(m.ym);
        months.push({
          ym: m.ym,
          before: before[i].remaining,
          total: m.remaining,
          left: projected.income + loanDues.lendDue - effectiveLiving - loanDues.borrowDue - m.remaining
        });
      });
    }
    return {
      months,
      paidBefore: candidateTx.installments - months.length,
      income: projected.income,
      incomeSource: projected.source,
      living: effectiveLiving
    };
  }

  function renderPurchaseImpactHtml(impact) {
    const hasIncome = impact.income > 0;
    const short = hasIncome ? impact.months.filter((m) => m.left < 0) : [];
    const rowHtml = (m) =>
      '<div class="impact-row' +
      (hasIncome && m.left < 0 ? ' is-short' : '') +
      '"><div class="impact-row-top"><span>' +
      escapeHtml(formatMonthVN(m.ym)) +
      '</span><strong>' +
      escapeHtml(formatVnd(m.total)) +
      '</strong></div><div class="impact-row-sub"><span>' +
      (m.before > 0 ? 'Đang có ' + escapeHtml(formatVnd(m.before)) : 'Chưa có khoản nào') +
      '</span>' +
      (hasIncome
        ? '<span class="impact-left">' +
          escapeHtml((m.left < 0 ? 'Thiếu ' : 'Còn dư ') + formatVnd(Math.abs(m.left))) +
          '</span>'
        : '') +
      '</div></div>';

    const paidNote = impact.paidBefore
      ? '<div class="helper-text">' +
        escapeHtml(
          impact.paidBefore +
            ' kỳ trước tháng nhập được coi là đã trả, không trừ tiền mặt. Nếu thật ra chưa trả, hãy bật Dư nợ cũ và chọn tháng này.'
        ) +
        '</div>'
      : '';
    if (!impact.months.length) return '<div class="impact-box">' + paidNote + '</div>';

    let html =
      '<div class="impact-box"><div class="impact-title">Tổng phải đóng nếu thêm món này</div>' + paidNote;
    if (short.length) {
      const worst = short.reduce((a, b) => (b.left < a.left ? b : a));
      html +=
        '<div class="impact-warning" role="alert">' +
        escapeHtml(
          'Có ' +
            short.length +
            ' tháng bị thiếu tiền. Thiếu nhiều nhất: ' +
            formatVnd(-worst.left) +
            ' vào ' +
            formatMonthVN(worst.ym) +
            '.'
        ) +
        '</div>';
    }
    html += impact.months.slice(0, 6).map(rowHtml).join('');
    if (impact.months.length > 6) {
      html +=
        '<details class="impact-more"><summary>Xem thêm ' +
        (impact.months.length - 6) +
        ' tháng</summary>' +
        impact.months.slice(6).map(rowHtml).join('') +
        '</details>';
    }
    html +=
      '<div class="helper-text">' +
      escapeHtml(
        !hasIncome
          ? 'Nhập Thu nhập cố định ở tab Setting để biết mỗi tháng còn dư hay thiếu.'
          : 'Còn dư = thu ' +
              formatVnd(impact.income) +
              (impact.incomeSource === 'dự thu cố định' ? '' : ' (' + impact.incomeSource + ')') +
              ' − chi cố định ' +
              formatVnd(impact.living) +
              ' − tổng phải đóng.' +
              (impact.living > 0 ? '' : ' Bạn chưa nhập Chi tiêu cố định ở tab Setting.')
      ) +
      '</div></div>';
    return html;
  }

  function renderFutureForecastDashboard(balances) {
    const subEl = $('ovForecastSourceSub');
    const verdictEl = $('ovForecastVerdict');
    const kpiEl = $('ovForecastKpis');
    const chartWrap = $('ovForecastChartWrap');
    const tableEl = $('ovForecastTable');
    const livingInput = $('ovForecastLivingInput');
    if (!verdictEl || !kpiEl || !chartWrap || !tableEl) return;

    const plan = getBudgetPlan();
    const curYM = getCurrentMonthStr();
    const effectiveLiving = getEffectiveFixedMonthlyExpense(plan);

    // Sync simulator input with saved effective fixed expense (without interrupting active typing)
    if (livingInput && document.activeElement !== livingInput) {
      livingInput.value = effectiveLiving > 0 ? formatNumberDots(effectiveLiving) : '';
    }

    // 1. Projected monthly income: strictly uses fixedMonthlyIncome (or recent avg if unset)
    const { income: projectedIncome, source: incomeSource } = computeProjectedIncome(plan, curYM);

    // 2. Planned monthly living expense (fixed costs list takes priority over legacy single value)
    const plannedLiving = livingInput ? parseVndInput(livingInput.value) : effectiveLiving;

    // 3. Project the NEXT 6 FUTURE MONTHS using unified engine (fixed costs + billed deferred + term loans!)
    const nextStartYM = addMonthsYM(curYM, 1);
    const curMonthDue = compute12MonthSchedule(curYM, 'all')[0].remaining;
    const overdueDue = computeOverdueTotal(curYM, 'all');
    const dueNow = curMonthDue + overdueDue;
    const startBal = balances.total - dueNow;
    const proj = buildFutureCashflowProjection(6, startBal, plannedLiving);
    const rows = proj.rows;
    const runningBal = proj.endBalance;
    const total6Spend = proj.totalSpend;
    const firstNegativeMonth = proj.firstNegativeMonth;
    const recoveryMonth = proj.recoveryMonth;
    const startsNegative = proj.startsNegative;
    const startLabel = dueNow > 0 ? 'số dư sau khi trả nợ đến hạn' : 'số dư hiện tại';
    const maxBarVal = proj.maxBarVal;
    const avgSpend = proj.avgSpend;
    const avgNet = proj.avgNet;

    if (subEl) {
      subEl.textContent =
        projectedIncome > 0
          ? 'Dự báo từ ' + formatMonthVN(nextStartYM) + ' (' + incomeSource + ' + lịch trả sau thực tế)'
          : 'Nhập Thu nhập cố định ở tab Setting để dự báo 6 tháng tới';
    }

    if (projectedIncome === 0 && total6Spend === 0 && dueNow === 0) {
      verdictEl.className = 'forecast-verdict neutral';
      verdictEl.textContent =
        'Chưa có thu nhập cố định và lịch trả sau tương lai. Vào tab Setting → Thu nhập cố định & Cảnh báo để nhập mức thu hàng tháng.';
      kpiEl.innerHTML = '';
      chartWrap.innerHTML = '';
      tableEl.innerHTML = '';
      return;
    }

    if (avgNet > 0) {
      if (startsNegative) {
        verdictEl.className = recoveryMonth ? 'forecast-verdict neutral' : 'forecast-verdict negative';
        verdictEl.textContent = recoveryMonth
          ? 'Dự thu CAO HƠN sức chi tương lai (+' +
            formatVnd(avgNet) +
            '/tháng). Với ' +
            startLabel +
            ' (' +
            formatVnd(startBal) +
            '), dự kiến đến ' +
            formatMonthVN(recoveryMonth) +
            ' sẽ hồi phục dương trở lại!'
          : 'Dự thu cao hơn sức chi (+' +
            formatVnd(avgNet) +
            '/tháng), nhưng do ' +
            startLabel +
            ' đang âm ' +
            formatVnd(startBal) +
            ', sau 6 tháng vẫn còn âm ' +
            formatVnd(runningBal) +
            '.';
      } else {
        verdictEl.className = 'forecast-verdict positive';
        verdictEl.textContent =
          'Dự thu đang CAO HƠN sức chi khoảng +' +
          formatVnd(avgNet) +
          '/tháng. Dự kiến sau 6 tháng tích lũy được ' +
          formatVnd(runningBal) +
          '.';
      }
    } else if (avgNet < 0) {
      verdictEl.className = 'forecast-verdict negative';
      verdictEl.textContent =
        'Dự thu đang THUA sức chi tương lai khoảng ' +
        formatVnd(Math.abs(avgNet)) +
        '/tháng!' +
        (firstNegativeMonth
          ? ' Nguy cơ âm tiền mặt từ ' + formatMonthVN(firstNegativeMonth) + ' — cần giảm chi hoặc hạn chế trả sau.'
          : ' Cần cân đối lại sức chi hàng tháng.');
    } else if (startsNegative) {
      verdictEl.className = 'forecast-verdict negative';
      verdictEl.textContent =
        'Dự thu chỉ vừa bằng sức chi, trong khi ' + startLabel + ' đang âm ' + formatVnd(startBal) + '.';
    } else {
      verdictEl.className = 'forecast-verdict neutral';
      verdictEl.textContent =
        'Dự thu tương lai đang bằng sức chi (~0 ₫ dư mỗi tháng). Nên giữ thêm khoản dự phòng.';
    }

    kpiEl.innerHTML =
      '<div class="burn-box"><span>Dự thu / tháng</span><strong style="color:var(--income)">' +
      escapeHtml(formatVnd(projectedIncome)) +
      '</strong></div>' +
      '<div class="burn-box"><span>Sức chi TB / tháng</span><strong style="color:var(--expense)">' +
      escapeHtml(formatVnd(avgSpend)) +
      '</strong></div>' +
      '<div class="burn-box"><span>Dư / Thiếu TB</span><strong style="color:' +
      (avgNet >= 0 ? 'var(--income)' : 'var(--expense)') +
      '">' +
      escapeHtml((avgNet >= 0 ? '+' : '') + formatVnd(avgNet)) +
      '</strong></div>';

    // SVG 6-Month Future Chart (Green = Projected Income, Red = Living Spend, Amber = Scheduled Deferred)
    if (maxBarVal > 0) {
      const W = 460;
      const H = 178;
      const padL = 40;
      const padR = 10;
      const padT = 14;
      const padB = 26;
      const plotW = W - padL - padR;
      const plotH = H - padT - padB;
      const colW = plotW / 6;

      const gridHtml = [0, 0.5, 1]
        .map((t) => {
          const y = padT + plotH * (1 - t);
          return (
            '<line x1="' +
            padL +
            '" y1="' +
            y.toFixed(1) +
            '" x2="' +
            (W - padR) +
            '" y2="' +
            y.toFixed(1) +
            '" stroke="var(--border)" stroke-dasharray="' +
            (t === 0 ? '0' : '3,3') +
            '" stroke-width="1"/>' +
            '<text x="' +
            (padL - 4) +
            '" y="' +
            (y + 3).toFixed(1) +
            '" text-anchor="end" font-size="9" fill="var(--text-muted)">' +
            escapeHtml(formatAxisTick(Math.round(maxBarVal * t))) +
            '</text>'
          );
        })
        .join('');

      const barsHtml = rows
        .map((r, idx) => {
          const x0 = padL + idx * colW;
          const bw = Math.min(18, (colW - 16) / 2);
          const gap = 4;
          const startX = x0 + (colW - (bw * 2 + gap)) / 2;
          const hInc = r.income > 0 ? Math.max(2, (r.income / maxBarVal) * plotH) : 0;
          const hLiv = r.living > 0 ? Math.max(2, (r.living / maxBarVal) * plotH) : 0;
          const hDef = r.deferred > 0 ? Math.max(2, (r.deferred / maxBarVal) * plotH) : 0;
          const spendX = startX + bw + gap;

          return (
            (hInc > 0
              ? '<rect x="' +
                startX.toFixed(1) +
                '" y="' +
                (padT + plotH - hInc).toFixed(1) +
                '" width="' +
                bw.toFixed(1) +
                '" height="' +
                hInc.toFixed(1) +
                '" rx="3" fill="#059669"/>'
              : '') +
            (hLiv > 0
              ? '<rect x="' +
                spendX.toFixed(1) +
                '" y="' +
                (padT + plotH - hLiv).toFixed(1) +
                '" width="' +
                bw.toFixed(1) +
                '" height="' +
                hLiv.toFixed(1) +
                '" rx="2" fill="#dc2626"/>'
              : '') +
            (hDef > 0
              ? '<rect x="' +
                spendX.toFixed(1) +
                '" y="' +
                (padT + plotH - hLiv - hDef).toFixed(1) +
                '" width="' +
                bw.toFixed(1) +
                '" height="' +
                hDef.toFixed(1) +
                '" rx="2" fill="#f59e0b"/>'
              : '') +
            '<text x="' +
            (x0 + colW / 2).toFixed(1) +
            '" y="' +
            (H - 7) +
            '" text-anchor="middle" font-size="10" font-weight="' +
            (r.net < 0 ? '800' : '600') +
            '" fill="' +
            (r.net < 0 ? 'var(--expense)' : 'var(--text-muted)') +
            '">' +
            escapeHtml(r.shortLabel) +
            '</text>'
          );
        })
        .join('');

      chartWrap.innerHTML =
        '<div class="chart-legend-inline" style="margin-bottom:4px">' +
        '<span class="legend-dot income">Dự thu</span>' +
        '<span class="legend-dot expense">Chi thường</span>' +
        '<span style="color:#d97706">■ Trả sau</span>' +
        '</div>' +
        '<svg class="chart-svg" viewBox="0 0 ' +
        W +
        ' ' +
        H +
        '" role="img" aria-label="Dự báo thu chi 6 tháng tới">' +
        gridHtml +
        barsHtml +
        '</svg>';
    } else {
      chartWrap.innerHTML = '';
    }

    const dueNowParts = [];
    if (overdueDue > 0) dueNowParts.push('Quá hạn ' + formatVnd(overdueDue));
    if (curMonthDue > 0) dueNowParts.push('Tháng này ' + formatVnd(curMonthDue));
    const dueNowHtml =
      dueNow > 0
        ? '<div class="forecast-row">' +
          '<div class="forecast-row-top"><strong>Nợ cần trả ngay</strong>' +
          '<strong style="color:var(--expense)">' +
          escapeHtml(formatVnd(-dueNow)) +
          '</strong></div>' +
          '<div class="forecast-row-sub"><span>' +
          escapeHtml(dueNowParts.join(' · ')) +
          '</span><span style="color:' +
          (startBal >= 0 ? 'var(--text)' : 'var(--expense)') +
          ';font-weight:700">Số dư: ' +
          escapeHtml(formatVnd(startBal)) +
          '</span></div></div>'
        : '';

    tableEl.innerHTML = dueNowHtml + rows
      .map((r) => {
        const netColor = r.net >= 0 ? 'var(--income)' : 'var(--expense)';
        const balColor = r.projectedBalance >= 0 ? 'var(--text)' : 'var(--expense)';
        return (
          '<div class="forecast-row">' +
          '<div class="forecast-row-top">' +
          '<strong>' +
          escapeHtml(formatMonthVN(r.ym)) +
          '</strong>' +
          '<strong style="color:' +
          netColor +
          '">' +
          escapeHtml((r.net >= 0 ? 'Dư +' : 'Thiếu ') + formatVnd(r.net)) +
          '</strong>' +
          '</div>' +
          '<div class="forecast-row-sub">' +
          '<span>Thu ' +
          escapeHtml(formatVnd(r.income)) +
          ' · Chi ' +
          escapeHtml(formatVnd(r.totalSpend)) +
          (r.deferred > 0 ? ' (trả sau ' + escapeHtml(formatVnd(r.deferred)) + ')' : '') +
          '</span>' +
          '<span style="color:' +
          balColor +
          ';font-weight:700">Số dư: ' +
          escapeHtml(formatVnd(r.projectedBalance)) +
          '</span>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  const CAT_CHART_PALETTE = [
    '#0f766e',
    '#dc2626',
    '#2563eb',
    '#d97706',
    '#7c3aed',
    '#db2777',
    '#059669',
    '#0891b2',
    '#ea580c',
    '#4f46e5'
  ];

  function computeDailyBreakdown(ymStr, monthTxs) {
    const daysCount = getDaysInMonthYM(ymStr);
    const days = [];
    for (let d = 1; d <= daysCount; d++) {
      days.push({
        day: d,
        dateStr: ymStr + '-' + pad2(d),
        income: 0,
        expense: 0,
        txs: []
      });
    }

    for (const tx of monthTxs) {
      if (!tx.date || !tx.date.startsWith(ymStr)) continue;
      const dayNum = parseInt(tx.date.slice(8, 10), 10);
      if (!dayNum || dayNum < 1 || dayNum > daysCount) continue;
      const slot = days[dayNum - 1];
      slot.txs.push(tx);
      const amt = Math.round(Number(tx.amount) || 0);
      if (tx.type === 'income') slot.income += amt;
      else if (tx.type === 'expense') slot.expense += amt;
    }

    let maxExpDay = null;
    let minExpDay = null;
    let maxIncDay = null;
    let minIncDay = null;
    let zeroExpDays = 0;

    for (const d of days) {
      if (d.expense > 0) {
        if (!maxExpDay || d.expense > maxExpDay.expense) maxExpDay = d;
        if (!minExpDay || d.expense < minExpDay.expense) minExpDay = d;
      } else {
        zeroExpDays++;
      }
      if (d.income > 0) {
        if (!maxIncDay || d.income > maxIncDay.income) maxIncDay = d;
        if (!minIncDay || d.income < minIncDay.income) minIncDay = d;
      }
    }

    return {
      days,
      daysCount,
      maxExpDay,
      minExpDay,
      maxIncDay,
      minIncDay,
      zeroExpDays
    };
  }

  function renderDailyAnalytics(ymStr, monthTxs) {
    const daily = computeDailyBreakdown(ymStr, monthTxs);
    const view = state.overview.dailyView === 'calendar' ? 'calendar' : 'bar';
    const metric = state.overview.dailyMetric || 'both';

    document.querySelectorAll('#ovDailyViewSwitch [data-daily-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.dailyView === view);
    });
    document.querySelectorAll('#ovDailyMetricSwitch [data-daily-metric]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.dailyMetric === metric);
    });

    renderDayHighlights(daily);
    if (view === 'calendar') {
      renderDailyCalendar(ymStr, daily, metric);
    } else {
      renderDailyBarChart(daily, metric);
    }
    renderSelectedDayDetail(daily);
  }

  function renderDayHighlights(daily) {
    const container = $('ovDayHighlights');
    const makeCard = (cls, label, dayObj, field, emptySub) => {
      if (!dayObj) {
        return (
          '<div class="day-hl-card ' +
          cls +
          '">' +
          '<span class="day-hl-label">' +
          escapeHtml(label) +
          '</span>' +
          '<strong class="day-hl-val">—</strong>' +
          '<span class="day-hl-sub">' +
          escapeHtml(emptySub) +
          '</span>' +
          '</div>'
        );
      }
      const val = dayObj[field];
      const dateShort = pad2(dayObj.day) + '/' + dayObj.dateStr.slice(5, 7);
      return (
        '<button type="button" class="day-hl-card clickable ' +
        cls +
        '" data-select-day="' +
        escapeHtml(dayObj.dateStr) +
        '">' +
        '<span class="day-hl-label">' +
        escapeHtml(label) +
        '</span>' +
        '<strong class="day-hl-val">' +
        escapeHtml(formatVnd(val)) +
        '</strong>' +
        '<span class="day-hl-sub">Ngày ' +
        escapeHtml(dateShort) +
        '</span>' +
        '</button>'
      );
    };

    const minExpSub =
      daily.minExpDay && daily.zeroExpDays > 0
        ? 'Ngày ' + pad2(daily.minExpDay.day) + '/' + daily.minExpDay.dateStr.slice(5, 7) + ' · ' + daily.zeroExpDays + ' ngày 0₫'
        : null;

    let minExpCard;
    if (!daily.minExpDay) {
      minExpCard = makeCard('hl-exp-min', 'Chi ít nhất', null, 'expense', 'Chưa có khoản chi');
    } else {
      minExpCard =
        '<button type="button" class="day-hl-card clickable hl-exp-min" data-select-day="' +
        escapeHtml(daily.minExpDay.dateStr) +
        '">' +
        '<span class="day-hl-label">Chi ít nhất (có chi)</span>' +
        '<strong class="day-hl-val">' +
        escapeHtml(formatVnd(daily.minExpDay.expense)) +
        '</strong>' +
        '<span class="day-hl-sub">' +
        escapeHtml(
          minExpSub || 'Ngày ' + pad2(daily.minExpDay.day) + '/' + daily.minExpDay.dateStr.slice(5, 7)
        ) +
        '</span>' +
        '</button>';
    }

    container.innerHTML =
      makeCard('hl-exp-max', 'Chi nhiều nhất', daily.maxExpDay, 'expense', 'Chưa có khoản chi') +
      minExpCard +
      makeCard('hl-inc-max', 'Thu nhiều nhất', daily.maxIncDay, 'income', 'Chưa có khoản thu') +
      makeCard('hl-inc-min', 'Thu ít nhất (có thu)', daily.minIncDay, 'income', 'Chưa có khoản thu');
  }

  function renderDailyBarChart(daily, metric) {
    const wrap = $('ovDailyChartWrap');
    let maxVal = 0;
    for (const d of daily.days) {
      if (metric !== 'income') maxVal = Math.max(maxVal, d.expense);
      if (metric !== 'expense') maxVal = Math.max(maxVal, d.income);
    }

    if (maxVal === 0) {
      wrap.innerHTML =
        '<div class="empty-hint">Chưa có dữ liệu Thu/Chi theo ngày trong tháng này để vẽ biểu đồ.</div>';
      return;
    }

    const W = 460;
    const H = 178;
    const padL = 38;
    const padR = 8;
    const padT = 12;
    const padB = 24;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const slotW = plotW / daily.daysCount;
    const selectedDate = state.overview.selectedDate;

    const yTicks = [0, 0.5, 1];
    const gridHtml = yTicks
      .map((t) => {
        const y = padT + plotH * (1 - t);
        const tickVal = Math.round(maxVal * t);
        return (
          '<line x1="' +
          padL +
          '" y1="' +
          y.toFixed(1) +
          '" x2="' +
          (W - padR) +
          '" y2="' +
          y.toFixed(1) +
          '" stroke="var(--border)" stroke-dasharray="' +
          (t === 0 ? '0' : '3,3') +
          '" stroke-width="1"/>' +
          '<text x="' +
          (padL - 4) +
          '" y="' +
          (y + 3).toFixed(1) +
          '" text-anchor="end" font-size="9" fill="var(--text-muted)">' +
          escapeHtml(formatAxisTick(tickVal)) +
          '</text>'
        );
      })
      .join('');

    const barsHtml = daily.days
      .map((d, idx) => {
        const x0 = padL + idx * slotW;
        const isSel = selectedDate === d.dateStr;
        const showLabel = d.day === 1 || d.day % 5 === 0 || d.day === daily.daysCount;
        let rects =
          '<rect class="hit-bg" x="' +
          x0.toFixed(1) +
          '" y="' +
          padT +
          '" width="' +
          slotW.toFixed(1) +
          '" height="' +
          plotH +
          '" fill="transparent" rx="2"/>';

        if (metric === 'both') {
          const bw = Math.max(2.5, (slotW - 3) / 2);
          if (d.income > 0) {
            const hInc = Math.max(2, (d.income / maxVal) * plotH);
            rects +=
              '<rect x="' +
              (x0 + 1).toFixed(1) +
              '" y="' +
              (padT + plotH - hInc).toFixed(1) +
              '" width="' +
              bw.toFixed(1) +
              '" height="' +
              hInc.toFixed(1) +
              '" rx="1.5" fill="#059669"/>';
          }
          if (d.expense > 0) {
            const hExp = Math.max(2, (d.expense / maxVal) * plotH);
            rects +=
              '<rect x="' +
              (x0 + 1.5 + bw).toFixed(1) +
              '" y="' +
              (padT + plotH - hExp).toFixed(1) +
              '" width="' +
              bw.toFixed(1) +
              '" height="' +
              hExp.toFixed(1) +
              '" rx="1.5" fill="#dc2626"/>';
          }
        } else {
          const val = metric === 'income' ? d.income : d.expense;
          const color = metric === 'income' ? '#059669' : '#dc2626';
          if (val > 0) {
            const bw = Math.max(4, slotW - 3);
            const hBar = Math.max(2, (val / maxVal) * plotH);
            rects +=
              '<rect x="' +
              (x0 + (slotW - bw) / 2).toFixed(1) +
              '" y="' +
              (padT + plotH - hBar).toFixed(1) +
              '" width="' +
              bw.toFixed(1) +
              '" height="' +
              hBar.toFixed(1) +
              '" rx="2" fill="' +
              color +
              '"/>';
          }
        }

        const labelHtml = showLabel
          ? '<text x="' +
            (x0 + slotW / 2).toFixed(1) +
            '" y="' +
            (H - 6) +
            '" text-anchor="middle" font-size="9" font-weight="' +
            (isSel ? '800' : '600') +
            '" fill="' +
            (isSel ? 'var(--primary)' : 'var(--text-muted)') +
            '">' +
            d.day +
            '</text>'
          : '';

        return (
          '<g class="chart-bar-hit' +
          (isSel ? ' selected' : '') +
          '" data-select-day="' +
          escapeHtml(d.dateStr) +
          '">' +
          rects +
          labelHtml +
          '</g>'
        );
      })
      .join('');

    wrap.innerHTML =
      '<svg class="chart-svg" viewBox="0 0 ' +
      W +
      ' ' +
      H +
      '" role="img" aria-label="Biểu đồ thu chi theo ngày">' +
      gridHtml +
      barsHtml +
      '</svg>';
  }

  function renderDailyCalendar(ymStr, daily, metric) {
    const wrap = $('ovDailyChartWrap');
    const firstMon0 = getFirstWeekdayMon0(ymStr);
    const todayStr = getTodayStr();
    const selectedDate = state.overview.selectedDate;

    let maxExp = 0;
    let maxInc = 0;
    for (const d of daily.days) {
      if (d.expense > maxExp) maxExp = d.expense;
      if (d.income > maxInc) maxInc = d.income;
    }

    const cells = [];
    for (let i = 0; i < firstMon0; i++) {
      cells.push('<div class="cal-cell empty"></div>');
    }

    for (const d of daily.days) {
      const isToday = d.dateStr === todayStr;
      const isSel = d.dateStr === selectedDate;
      let bgStyle = '';

      if (metric === 'income' && d.income > 0 && maxInc > 0) {
        const alpha = (0.1 + 0.32 * (d.income / maxInc)).toFixed(2);
        bgStyle = ' style="background:rgba(5,150,105,' + alpha + ')"';
      } else if (metric !== 'income' && d.expense > 0 && maxExp > 0) {
        const alpha = (0.08 + 0.32 * (d.expense / maxExp)).toFixed(2);
        bgStyle = ' style="background:rgba(220,38,38,' + alpha + ')"';
      } else if (metric === 'both' && d.income > 0 && maxInc > 0) {
        const alpha = (0.08 + 0.22 * (d.income / maxInc)).toFixed(2);
        bgStyle = ' style="background:rgba(5,150,105,' + alpha + ')"';
      }

      const miniLines = [];
      if (metric !== 'expense' && d.income > 0) {
        miniLines.push('<span class="cal-mini-amt inc">+' + escapeHtml(formatAxisTick(d.income)) + '</span>');
      }
      if (metric !== 'income' && d.expense > 0) {
        miniLines.push('<span class="cal-mini-amt exp">-' + escapeHtml(formatAxisTick(d.expense)) + '</span>');
      }

      cells.push(
        '<button type="button" class="cal-cell' +
          (isToday ? ' today' : '') +
          (isSel ? ' selected' : '') +
          '" data-select-day="' +
          escapeHtml(d.dateStr) +
          '"' +
          bgStyle +
          '>' +
          '<span class="cal-day-num">' +
          d.day +
          '</span>' +
          '<div class="cal-dots">' +
          miniLines.join('') +
          '</div>' +
          '</button>'
      );
    }

    wrap.innerHTML =
      '<div class="cal-weekdays"><span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span><span>CN</span></div>' +
      '<div class="cal-grid">' +
      cells.join('') +
      '</div>';
  }

  function renderSelectedDayDetail(daily) {
    const boxChart = $('ovSelectedDayBox');
    const boxHL = $('ovSelectedDayBoxHL');
    const sel = state.overview.selectedDate;

    const clearBox = (el) => {
      if (!el) return;
      el.classList.add('hidden');
      el.innerHTML = '';
    };

    if (!sel) {
      clearBox(boxChart);
      clearBox(boxHL);
      return;
    }

    const dayObj = daily.days.find((d) => d.dateStr === sel);
    if (!dayObj) {
      clearBox(boxChart);
      clearBox(boxHL);
      return;
    }

    const activeOrder = getDashboardOrder();
    const useHL =
      state.overview.selectedDateSource === 'hl'
        ? activeOrder.includes('daily_highlights')
        : !activeOrder.includes('daily_chart') && activeOrder.includes('daily_highlights');
    const targetBox = useHL ? boxHL : boxChart;
    const otherBox = useHL ? boxChart : boxHL;
    clearBox(otherBox);
    if (!targetBox) return;

    const itemsHtml = dayObj.txs.length
      ? '<div class="selected-day-items">' +
        dayObj.txs
          .map((tx) => {
            const cat = tx.categoryId ? getCategoryById(tx.categoryId) : null;
            const ownerName = getMemberName(tx.owner);
            let label = tx.note || (cat ? cat.name : tx.type === 'income' ? 'Thu' : tx.type === 'expense' ? 'Chi' : tx.type === 'transfer' ? 'Chuyển nhau' : 'Trả nợ');
            const prefix = tx.type === 'income' ? '+' : tx.type === 'expense' || tx.type === 'bill_pay' ? '-' : '';
            return (
              '<div class="selected-day-row">' +
              '<span>' +
              escapeHtml(label) +
              ' <em>(' +
              escapeHtml(ownerName) +
              ')</em></span>' +
              '<strong class="tx-amount ' +
              escapeHtml(tx.type) +
              '" style="font-size:12px">' +
              escapeHtml(prefix + formatVnd(tx.amount)) +
              '</strong>' +
              '</div>'
            );
          })
          .join('') +
        '</div>'
      : '<div class="empty-hint">Không có giao dịch nào trong ngày này.</div>';

    targetBox.classList.remove('hidden');
    targetBox.innerHTML =
      '<div class="selected-day-head">' +
      '<span class="selected-day-title">Chi tiết ngày ' +
      escapeHtml(formatDateVN(dayObj.dateStr)) +
      '</span>' +
      '<button type="button" class="btn-link" data-close-selected-day="1">Đóng</button>' +
      '</div>' +
      '<div class="selected-day-totals">' +
      '<span class="inc">Thu: +' +
      escapeHtml(formatVnd(dayObj.income)) +
      '</span>' +
      '<span class="exp">Chi: -' +
      escapeHtml(formatVnd(dayObj.expense)) +
      '</span>' +
      '</div>' +
      itemsHtml;
  }

  function renderDonutChart(entries, totalBase, isIncome) {
    const wrap = $('ovDonutWrap');
    if (!entries.length || totalBase <= 0) {
      wrap.innerHTML = '';
      return;
    }

    const r = 64;
    const cx = 90;
    const cy = 90;
    const circ = 2 * Math.PI * r;
    let offset = 0;

    const slices = entries
      .map(([catId, total], idx) => {
        const cat = catId === '__uncat__' ? null : getCategoryById(catId);
        const frac = total / totalBase;
        const len = Math.max(1.5, frac * circ);
        const color = cat ? getCategoryColor(cat, idx) : CAT_CHART_PALETTE[idx % CAT_CHART_PALETTE.length];
        const seg =
          '<circle cx="' +
          cx +
          '" cy="' +
          cy +
          '" r="' +
          r +
          '" fill="none" stroke="' +
          color +
          '" stroke-width="24" stroke-dasharray="' +
          len.toFixed(2) +
          ' ' +
          circ.toFixed(2) +
          '" stroke-dashoffset="' +
          (-offset).toFixed(2) +
          '" transform="rotate(-90 ' +
          cx +
          ' ' +
          cy +
          ')"/>';
        offset += len;
        return seg;
      })
      .join('');

    const totalText = formatVnd(totalBase);
    const valFontSize = totalText.length > 13 ? 11 : totalText.length > 10 ? 12.5 : 14;

    wrap.innerHTML =
      '<svg class="donut-svg" viewBox="0 0 180 180" role="img" aria-label="Biểu đồ tỷ trọng danh mục">' +
      '<circle cx="' +
      cx +
      '" cy="' +
      cy +
      '" r="' +
      r +
      '" fill="none" stroke="var(--border)" stroke-width="24"/>' +
      slices +
      '<text x="90" y="83" text-anchor="middle" font-size="11" font-weight="600" fill="var(--text-muted)">' +
      (isIncome ? 'Tổng thu' : 'Tổng chi') +
      '</text>' +
      '<text x="90" y="102" text-anchor="middle" font-size="' +
      valFontSize +
      '" font-weight="800" fill="var(--text)">' +
      escapeHtml(totalText) +
      '</text>' +
      '</svg>';
  }

  function renderTrend6Chart(endYM) {
    const wrap = $('ovTrend6Wrap');
    const months = [];
    let maxVal = 0;

    for (let i = 5; i >= 0; i--) {
      const ym = addMonthsYM(endYM, -i);
      const sum = computeMonthSummary(ym);
      maxVal = Math.max(maxVal, sum.income, sum.expense);
      months.push({
        ym,
        shortLabel: 'T' + parseInt(ym.slice(5, 7), 10) + '/' + ym.slice(2, 4),
        income: sum.income,
        expense: sum.expense
      });
    }

    if (maxVal === 0) {
      wrap.innerHTML = '<div class="empty-hint">Chưa có dữ liệu Thu/Chi trong 6 tháng gần đây.</div>';
      return;
    }

    const W = 460;
    const H = 176;
    const padL = 40;
    const padR = 10;
    const padT = 14;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const colW = plotW / months.length;

    const gridHtml = [0, 0.5, 1]
      .map((t) => {
        const y = padT + plotH * (1 - t);
        return (
          '<line x1="' +
          padL +
          '" y1="' +
          y.toFixed(1) +
          '" x2="' +
          (W - padR) +
          '" y2="' +
          y.toFixed(1) +
          '" stroke="var(--border)" stroke-dasharray="' +
          (t === 0 ? '0' : '3,3') +
          '" stroke-width="1"/>' +
          '<text x="' +
          (padL - 4) +
          '" y="' +
          (y + 3).toFixed(1) +
          '" text-anchor="end" font-size="9" fill="var(--text-muted)">' +
          escapeHtml(formatAxisTick(Math.round(maxVal * t))) +
          '</text>'
        );
      })
      .join('');

    const colsHtml = months
      .map((m, idx) => {
        const x0 = padL + idx * colW;
        const isCurrent = m.ym === endYM;
        const bw = Math.min(20, (colW - 18) / 2);
        const gap = 4;
        const pairW = bw * 2 + gap;
        const startX = x0 + (colW - pairW) / 2;
        const hInc = m.income > 0 ? Math.max(2, (m.income / maxVal) * plotH) : 0;
        const hExp = m.expense > 0 ? Math.max(2, (m.expense / maxVal) * plotH) : 0;

        return (
          '<g class="trend-col-hit' +
          (isCurrent ? ' active' : '') +
          '" data-jump-month="' +
          escapeHtml(m.ym) +
          '">' +
          '<rect class="hit-bg" x="' +
          (x0 + 2).toFixed(1) +
          '" y="' +
          padT +
          '" width="' +
          (colW - 4).toFixed(1) +
          '" height="' +
          plotH +
          '" rx="6" fill="transparent"/>' +
          (hInc > 0
            ? '<rect x="' +
              startX.toFixed(1) +
              '" y="' +
              (padT + plotH - hInc).toFixed(1) +
              '" width="' +
              bw.toFixed(1) +
              '" height="' +
              hInc.toFixed(1) +
              '" rx="3" fill="#059669"/>'
            : '') +
          (hExp > 0
            ? '<rect x="' +
              (startX + bw + gap).toFixed(1) +
              '" y="' +
              (padT + plotH - hExp).toFixed(1) +
              '" width="' +
              bw.toFixed(1) +
              '" height="' +
              hExp.toFixed(1) +
              '" rx="3" fill="#dc2626"/>'
            : '') +
          '<text x="' +
          (x0 + colW / 2).toFixed(1) +
          '" y="' +
          (H - 7) +
          '" text-anchor="middle" font-size="10" font-weight="' +
          (isCurrent ? '800' : '600') +
          '" fill="' +
          (isCurrent ? 'var(--primary)' : 'var(--text-muted)') +
          '">' +
          escapeHtml(m.shortLabel) +
          '</text>' +
          '</g>'
        );
      })
      .join('');

    wrap.innerHTML =
      '<svg class="chart-svg" viewBox="0 0 ' +
      W +
      ' ' +
      H +
      '" role="img" aria-label="Xu hướng thu chi 6 tháng">' +
      gridHtml +
      colsHtml +
      '</svg>';
  }

  function renderMemberCompareDashboard(summary) {
    const wrap = $('ovMemberCompareWrap');
    const members = getMembers();
    if (!members.length) {
      wrap.innerHTML = '<div class="empty-hint">Chưa có thành viên nào để so sánh.</div>';
      return;
    }

    const maxVal = Math.max(
      1,
      ...members.map((m) => Math.max(summary.incomeByMember[m.id] || 0, summary.expenseByMember[m.id] || 0))
    );

    wrap.innerHTML = members
      .map((m, idx) => {
        const inc = summary.incomeByMember[m.id] || 0;
        const exp = summary.expenseByMember[m.id] || 0;
        const net = inc - exp;
        const expShare = summary.expense > 0 ? Math.round((exp / summary.expense) * 100) : 0;
        const incPctBar = inc > 0 ? Math.max(3, Math.round((inc / maxVal) * 100)) : 0;
        const expPctBar = exp > 0 ? Math.max(3, Math.round((exp / maxVal) * 100)) : 0;

        return (
          '<div class="member-cmp-row">' +
          '<div class="member-cmp-head">' +
          '<span class="badge" style="' +
          memberTagStyle(m, idx) +
          '">' +
          escapeHtml(m.name) +
          '</span>' +
          '<span class="section-sub">Chiếm ' +
          expShare +
          '% chi · Dư ' +
          escapeHtml((net >= 0 ? '+' : '') + formatVnd(net)) +
          '</span>' +
          '</div>' +
          '<div class="member-cmp-bars">' +
          '<div class="mini-bar-row">' +
          '<span style="color:var(--income);font-weight:700">Thu</span>' +
          '<div class="progress-track"><div class="progress-fill income" style="width:' +
          incPctBar +
          '%"></div></div>' +
          '<strong>' +
          escapeHtml(formatVnd(inc)) +
          '</strong>' +
          '</div>' +
          '<div class="mini-bar-row">' +
          '<span style="color:var(--expense);font-weight:700">Chi</span>' +
          '<div class="progress-track"><div class="progress-fill expense" style="width:' +
          expPctBar +
          '%"></div></div>' +
          '<strong>' +
          escapeHtml(formatVnd(exp)) +
          '</strong>' +
          '</div>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function renderPaymentMixDashboard(summary) {
    const wrap = $('ovPaymentMixWrap');
    if (summary.expense <= 0) {
      wrap.innerHTML = '<div class="empty-hint">Chưa có khoản chi nào trong tháng này.</div>';
      return;
    }

    const byChannel = {};
    for (const tx of summary.spendItems) {
      const chId = tx.channel || 'ch_cash';
      byChannel[chId] = (byChannel[chId] || 0) + Math.round(Number(tx.amount) || 0);
    }

    const entries = Object.entries(byChannel)
      .map(([chId, amt]) => {
        const ch = getChannelById(chId);
        const kind = ch ? ch.kind : 'cash';
        const color = kind === 'cash' ? '#059669' : kind === 'spaylater' ? '#ea580c' : '#4f46e5';
        return {
          name: ch ? ch.name : chId,
          kind,
          amt,
          pct: Math.round((amt / summary.expense) * 100),
          color
        };
      })
      .sort((a, b) => b.amt - a.amt);

    const segsHtml = entries
      .map(
        (e) =>
          '<div class="stacked-bar-seg" style="width:' +
          Math.max(2, (e.amt / summary.expense) * 100).toFixed(1) +
          '%;background:' +
          e.color +
          '"></div>'
      )
      .join('');

    const legendHtml = entries
      .map(
        (e) =>
          '<div class="mix-legend-row">' +
          '<span><span class="cat-color-dot" style="background:' +
          e.color +
          '"></span>' +
          escapeHtml(e.name) +
          ' (' +
          e.pct +
          '%)</span>' +
          '<strong>' +
          escapeHtml(formatVnd(e.amt)) +
          '</strong>' +
          '</div>'
      )
      .join('');

    wrap.innerHTML =
      '<div class="stacked-bar-track">' + segsHtml + '</div><div class="mix-legend-list">' + legendHtml + '</div>';
  }

  function renderWeekdayPatternDashboard(ymStr, monthTxs) {
    const wrap = $('ovWeekdayWrap');
    const peakEl = $('ovWeekdayPeakLabel');
    const labels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    const totals = [0, 0, 0, 0, 0, 0, 0];

    for (const tx of monthTxs) {
      if (tx.type !== 'expense' || !tx.date || !/^\d{4}-\d{2}-\d{2}$/.test(tx.date)) continue;
      const p = tx.date.split('-');
      const jsDay = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10)).getDay();
      const mon0 = (jsDay + 6) % 7;
      totals[mon0] += Math.round(Number(tx.amount) || 0);
    }

    const maxVal = Math.max(...totals);
    if (maxVal === 0) {
      peakEl.textContent = '';
      wrap.innerHTML = '<div class="empty-hint">Chưa có dữ liệu chi tiêu trong tháng để phân tích theo thứ.</div>';
      return;
    }

    const peakIdx = totals.indexOf(maxVal);
    peakEl.textContent = 'Cao nhất: ' + labels[peakIdx] + ' (' + formatVnd(maxVal) + ')';

    const W = 460;
    const H = 160;
    const padL = 40;
    const padR = 10;
    const padT = 16;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const colW = plotW / 7;

    const gridHtml = [0, 0.5, 1]
      .map((t) => {
        const y = padT + plotH * (1 - t);
        return (
          '<line x1="' +
          padL +
          '" y1="' +
          y.toFixed(1) +
          '" x2="' +
          (W - padR) +
          '" y2="' +
          y.toFixed(1) +
          '" stroke="var(--border)" stroke-dasharray="' +
          (t === 0 ? '0' : '3,3') +
          '" stroke-width="1"/>' +
          '<text x="' +
          (padL - 4) +
          '" y="' +
          (y + 3).toFixed(1) +
          '" text-anchor="end" font-size="9" fill="var(--text-muted)">' +
          escapeHtml(formatAxisTick(Math.round(maxVal * t))) +
          '</text>'
        );
      })
      .join('');

    const barsHtml = totals
      .map((val, idx) => {
        const x0 = padL + idx * colW;
        const bw = Math.min(30, colW - 18);
        const bx = x0 + (colW - bw) / 2;
        const hBar = val > 0 ? Math.max(3, (val / maxVal) * plotH) : 0;
        const isPeak = idx === peakIdx;
        const isWeekend = idx >= 5;
        const fill = isPeak ? 'var(--expense)' : isWeekend ? '#f59e0b' : 'var(--primary)';

        return (
          (hBar > 0
            ? '<rect x="' +
              bx.toFixed(1) +
              '" y="' +
              (padT + plotH - hBar).toFixed(1) +
              '" width="' +
              bw.toFixed(1) +
              '" height="' +
              hBar.toFixed(1) +
              '" rx="5" fill="' +
              fill +
              '"/>' +
              '<text x="' +
              (x0 + colW / 2).toFixed(1) +
              '" y="' +
              (padT + plotH - hBar - 4).toFixed(1) +
              '" text-anchor="middle" font-size="9" font-weight="700" fill="var(--text-muted)">' +
              escapeHtml(formatAxisTick(val)) +
              '</text>'
            : '') +
          '<text x="' +
          (x0 + colW / 2).toFixed(1) +
          '" y="' +
          (H - 7) +
          '" text-anchor="middle" font-size="10" font-weight="' +
          (isPeak ? '800' : '600') +
          '" fill="' +
          (isPeak ? 'var(--expense)' : 'var(--text-muted)') +
          '">' +
          labels[idx] +
          '</text>'
        );
      })
      .join('');

    wrap.innerHTML =
      '<svg class="chart-svg" viewBox="0 0 ' +
      W +
      ' ' +
      H +
      '" role="img" aria-label="Thói quen chi tiêu theo thứ trong tuần">' +
      gridHtml +
      barsHtml +
      '</svg>';
  }

  function renderTopExpensesAndBurnRateDashboard(ymStr, summary) {
    const burnGrid = $('ovBurnRateGrid');
    const topList = $('ovTopExpensesList');
    const daysInMonth = getDaysInMonthYM(ymStr);
    const todayStr = getTodayStr();
    const isCurrentMonth = ymStr === todayStr.slice(0, 7);
    const elapsedDays = isCurrentMonth ? Math.max(1, parseInt(todayStr.slice(8, 10), 10)) : daysInMonth;

    const avgPerDay = Math.round(summary.expense / elapsedDays);
    // Bills are fixed for the month, so only day-to-day spending is projected forward
    const projectedMonth = isCurrentMonth
      ? Math.round(((summary.expense - summary.billExpense) / elapsedDays) * daysInMonth) + summary.billExpense
      : summary.expense;
    const savingsRate =
      summary.income > 0 ? Math.round(((summary.income - summary.expense) / summary.income) * 100) : null;

    burnGrid.innerHTML =
      '<div class="burn-box"><span>Chi TB / ngày</span><strong>' +
      escapeHtml(formatVnd(avgPerDay)) +
      '</strong></div>' +
      '<div class="burn-box"><span>' +
      (isCurrentMonth ? 'Dự báo cả tháng' : 'Tổng chi tháng') +
      '</span><strong>' +
      escapeHtml(formatVnd(projectedMonth)) +
      '</strong></div>' +
      '<div class="burn-box"><span>Tỷ lệ tiết kiệm</span><strong style="color:' +
      (savingsRate === null ? 'var(--text-muted)' : savingsRate >= 0 ? 'var(--income)' : 'var(--expense)') +
      '">' +
      (savingsRate === null ? '—' : savingsRate + '%') +
      '</strong></div>';

    const topExpenses = summary.spendItems
      .slice()
      .sort((a, b) => (Number(b.amount) || 0) - (Number(a.amount) || 0))
      .slice(0, 5);

    if (!topExpenses.length) {
      topList.innerHTML = '<div class="empty-hint">Chưa có khoản chi nào trong tháng này.</div>';
      return;
    }

    topList.innerHTML = topExpenses
      .map((tx, idx) => {
        const cat = tx.categoryId ? getCategoryById(tx.categoryId) : null;
        const title = tx.note || (cat ? cat.name : 'Chi tiêu');
        const when = tx.isBill ? 'Kỳ ' + tx.termIndex + '/' + tx.inst : formatDateVN(tx.date);
        const sub = when + ' · ' + getMemberName(tx.owner) + (cat && tx.note ? ' · ' + cat.name : '');
        return (
          '<div class="top-exp-row">' +
          '<div class="top-exp-left">' +
          '<span class="top-rank">' +
          (idx + 1) +
          '</span>' +
          '<div class="top-exp-info">' +
          '<span class="top-exp-title">' +
          escapeHtml(title) +
          '</span>' +
          '<span class="top-exp-sub">' +
          escapeHtml(sub) +
          '</span>' +
          '</div>' +
          '</div>' +
          '<span class="top-exp-amt">-' +
          escapeHtml(formatVnd(tx.amount)) +
          '</span>' +
          '</div>'
        );
      })
      .join('');
  }

  function renderCategoryBreakdown(summary) {
    const container = $('ovCategoryBreakdown');
    const bType = state.overview.breakdownType === 'income' ? 'income' : 'expense';
    const isIncome = bType === 'income';
    const members = getMembers();

    $('ovBreakdownTitle').textContent = isIncome ? 'Thu theo danh mục' : 'Chi theo danh mục';
    const memberTotalsMap = isIncome ? summary.incomeByMember : summary.expenseByMember;
    const splitParts = members.map((m) => m.name + ': ' + formatVnd(memberTotalsMap[m.id] || 0));
    $('ovOwnerExpenseSplit').textContent = splitParts.length
      ? (isIncome ? 'Thu — ' : 'Chi — ') + splitParts.join(' · ')
      : '';

    document.querySelectorAll('#ovBreakdownSwitch [data-breakdown-type]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.breakdownType === bType);
    });

    const map = isIncome ? summary.incomeByCategory : summary.expenseByCategory;
    const entries = Object.entries(map).sort((a, b) => b[1] - a[1]);
    const totalBase = isIncome ? summary.income : summary.expense;

    renderDonutChart(entries, totalBase, isIncome);

    if (!entries.length) {
      container.innerHTML =
        '<div class="empty-hint">Chưa có khoản ' + (isIncome ? 'thu' : 'chi') + ' nào trong tháng này.</div>';
      return;
    }

    const denom = totalBase || 1;
    container.innerHTML = entries
      .map(([catId, total], idx) => {
        const cat = catId === '__uncat__' ? null : getCategoryById(catId);
        const name = cat ? cat.name : 'Chưa phân loại';
        const pct = Math.min(100, Math.round((total / denom) * 100));
        const color = cat ? getCategoryColor(cat, idx) : CAT_CHART_PALETTE[idx % CAT_CHART_PALETTE.length];
        return (
          '<div class="breakdown-item">' +
          '<div class="breakdown-top">' +
          '<span class="breakdown-name"><span class="cat-color-dot" style="background:' +
          color +
          '"></span>' +
          escapeHtml(name) +
          ' (' +
          pct +
          '%)</span>' +
          '<span class="breakdown-amount">' +
          escapeHtml(formatVnd(total)) +
          '</span>' +
          '</div>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' +
          pct +
          '%;background:' +
          color +
          '"></div></div>' +
          '</div>'
        );
      })
      .join('');
  }

  // Entries that are likely typed wrong and would make the totals look off
  function findSuspectTxs() {
    const suspects = [];
    const seen = {};
    const paid = {};
    for (const tx of state.data.transactions) {
      const ch = tx.channel ? getChannelById(tx.channel) : null;
      if (tx.type === 'expense' && ch && ch.kind !== 'cash' && !tx.firstBillMonth) {
        suspects.push({ tx, why: 'Kênh trả sau nhưng không có kỳ sao kê, đang bị tính như tiền mặt' });
      }
      if (tx.type === 'bill_pay' && tx.billMonthRef) {
        const key = tx.channel + '|' + tx.billMonthRef;
        paid[key] = paid[key] || { tx, total: 0 };
        paid[key].total += Math.round(Number(tx.amount) || 0);
      }
      const sameKey = JSON.stringify([
        tx.type, tx.date, Number(tx.amount) || 0, tx.owner, tx.toOwner || '', tx.channel, tx.categoryId || '',
        tx.note || '', tx.firstBillMonth || '', tx.billMonthRef || ''
      ]);
      if (seen[sameKey]) suspects.push({ tx, why: 'Giống hệt một khoản khác, có thể bị nhập 2 lần' });
      seen[sameKey] = true;
    }
    for (const { tx, total } of Object.values(paid)) {
      const due = state.data.transactions.reduce((sum, t) => {
        const bill = t.channel === tx.channel ? getBillForMonth(t, tx.billMonthRef) : null;
        return sum + (bill ? bill.amount : 0);
      }, 0);
      if (total > due) {
        suspects.push({
          tx,
          why:
            'Đã trả ' + formatVnd(total) + ' cho ' + formatMonthVN(tx.billMonthRef) +
            ' nhưng kỳ này chỉ phải đóng ' + formatVnd(due)
        });
      }
    }
    return suspects;
  }

  function renderYearOverview() {
    const wrap = $('ovYearWrap');
    if (!wrap) return;
    const monthYear = state.overview.month.slice(0, 4);
    if (state.overview.yearFor !== monthYear) {
      state.overview.yearFor = monthYear;
      state.overview.year = Number(monthYear);
    }
    const year = String(state.overview.year);
    $('ovYearTitle').textContent = 'Tổng cả năm ' + year;

    const signed = (n) => (n > 0 ? '+' : '') + formatVnd(n);
    const nameOf = (tx, fallback) => {
      const cat = tx.categoryId ? getCategoryById(tx.categoryId) : null;
      return tx.note || (cat ? cat.name : fallback);
    };
    const itemHtml = (name, sub, amountText, counted) =>
      '<div class="year-item' + (counted ? '' : ' not-counted') + '"><span>' + escapeHtml(name) +
      '<small>' + escapeHtml(sub) + '</small></span><strong>' + escapeHtml(amountText) + '</strong></div>';
    const numbersHtml = (s) =>
      '<div class="impact-row-sub"><span>Thu ' + escapeHtml(formatVnd(s.income)) +
      '</span><span>Thực chi ' + escapeHtml(formatVnd(s.cashExpense !== undefined ? s.cashExpense : s.expense)) +
      '</span><span>Dự chi sao kê ' + escapeHtml(formatVnd(s.billExpense)) + '</span></div>' +
      '<div class="impact-row-sub"><span>Thu trừ thực chi</span><strong>' +
      escapeHtml(signed(s.income - (s.cashExpense !== undefined ? s.cashExpense : s.expense))) + '</strong></div>';

    const total = { income: 0, expense: 0, billExpense: 0 };
    let rows = '';
    for (let i = 1; i <= 12; i++) {
      const ym = year + '-' + pad2(i);
      const s = computeMonthSummary(ym);
      if (!s.transactions.length && !s.billItems.length) continue;
      total.income += s.income;
      total.expense += s.expense;
      total.billExpense += s.billExpense;

      const bills = s.billItems.map((b) => {
        const ch = getChannelById(b.channel);
        return itemHtml(
          nameOf(b, 'Khoản trả sau'),
          'Kỳ ' + b.termIndex + '/' + b.inst + ' · ' + (ch ? ch.name : 'Trả sau') + ' · mua ' + formatDateVN(b.date),
          '-' + formatVnd(b.amount),
          true
        );
      });
      const others = s.transactions.map((tx) => {
        const day = formatDateVN(tx.date);
        const amt = formatVnd(tx.amount);
        if (tx.type === 'income') return itemHtml(nameOf(tx, 'Thu nhập'), day, '+' + amt, true);
        if (tx.type === 'transfer') return itemHtml(nameOf(tx, 'Chuyển nhau'), day + ' · không tính vào chi', amt, false);
        if (tx.type === 'bill_pay') {
          return itemHtml(
            'Trả nợ ' + (tx.billMonthRef ? formatMonthVN(tx.billMonthRef) : ''),
            day + ' · không tính vào chi, vì kỳ nợ đã tính rồi',
            amt,
            false
          );
        }
        if (tx.firstBillMonth) {
          return itemHtml(
            nameOf(tx, 'Mua trả sau'),
            day + ' · mua trả sau, tính vào chi từ ' + formatMonthVN(tx.firstBillMonth),
            amt,
            false
          );
        }
        return itemHtml(nameOf(tx, 'Chi tiêu'), day, '-' + amt, true);
      });
      rows +=
        '<details class="impact-row year-month"><summary><div class="impact-row-top"><span>' +
        escapeHtml(formatMonthVN(ym)) + ' ▾</span><strong>Chi ' + escapeHtml(formatVnd(s.expense)) +
        '</strong></div>' + numbersHtml(s) + '</summary>' + bills.join('') + others.join('') + '</details>';
    }

    const suspects = findSuspectTxs();
    const suspectHtml = suspects.length
      ? '<details class="impact-row is-short year-month"><summary><div class="impact-row-top"><span>Nên xem lại ' +
        suspects.length + ' khoản ▾</span></div></summary>' +
        suspects
          .map(({ tx, why }) =>
            itemHtml(nameOf(tx, tx.type === 'bill_pay' ? 'Trả nợ' : 'Giao dịch'), formatDateVN(tx.date) + ' · ' + why, formatVnd(tx.amount), true)
          )
          .join('') +
        '</details>'
      : '';

    wrap.innerHTML =
      suspectHtml +
      (rows
        ? '<div class="impact-row year-total"><div class="impact-row-top"><span>Cả năm</span><strong>Chi ' +
          escapeHtml(formatVnd(total.expense)) + '</strong></div>' + numbersHtml(total) + '</div>' + rows +
          '<div class="helper-text">Bấm vào từng tháng để xem các khoản đã cộng.</div>'
        : '<div class="empty-hint">Năm này chưa có giao dịch nào.</div>');
  }

  function renderBillRows(billItems) {
    if (!billItems.length) return '';
    return (
      '<div class="tx-group-title">Dự chi sao kê tháng này (chưa trừ Thực chi)</div>' +
      billItems
        .map((b) => {
          const cat = b.categoryId ? getCategoryById(b.categoryId) : null;
          const ch = getChannelById(b.channel);
          return (
            '<div class="tx-item">' +
            '<div class="tx-row-top"><div class="tx-main-info"><div class="tx-title">' +
            escapeHtml(b.note || (cat ? cat.name : 'Khoản trả sau')) +
            '</div><div class="tx-badges"><span class="badge badge-bill">Dự chi · Kỳ ' +
            b.termIndex +
            '/' +
            b.inst +
            '</span><span class="badge">' +
            escapeHtml(ch ? ch.name : 'Trả sau') +
            '</span></div></div><div class="tx-amount" style="color:var(--bill)">' +
            escapeHtml(formatVnd(b.amount)) +
            '</div></div><div class="tx-footer"><span>Mua ngày ' +
            escapeHtml(formatDateVN(b.date)) +
            '</span></div></div>'
          );
        })
        .join('') +
      '<div class="tx-group-title">Giao dịch theo ngày</div>'
    );
  }

  function syncTodayRollover() {
    const today = getTodayStr();
    if (state.overview.lastToday !== today) {
      state.overview.lastToday = today;
      state.overview.txDate = today;
      state.overview.month = today.slice(0, 7);
      return true;
    }
    return false;
  }

  function renderOverviewTxList(transactions, billItems) {
    syncTodayRollover();
    const filter = state.overview.filterType;
    const mode = state.overview.txMode === 'month' ? 'month' : 'day';
    const today = getTodayStr();
    if (!state.overview.txDate) state.overview.txDate = today;

    // Sync Day/Month toggle UI
    document.querySelectorAll('#ovTxModeSwitch [data-tx-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.txMode === mode);
    });
    const dayBar = $('ovTxDayBar');
    if (dayBar) dayBar.classList.toggle('hidden', mode !== 'day');
    if ($('ovTxDatePicker')) $('ovTxDatePicker').value = state.overview.txDate;
    if ($('btnJumpTxToday')) $('btnJumpTxToday').classList.toggle('hidden', state.overview.txDate === today);

    let sourceTxs = transactions;
    let bills = [];
    if (mode === 'day') {
      sourceTxs = state.data.transactions
        .filter((t) => t.date === state.overview.txDate)
        .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    } else {
      bills = filter === 'all' || filter === 'expense' ? billItems || [] : [];
    }

    const filtered = filter === 'all' ? sourceTxs : sourceTxs.filter((t) => t.type === filter);
    const billsHtml = renderBillRows(bills);
    $('ovTxCount').textContent = filtered.length + bills.length + ' mục';

    document.querySelectorAll('#ovTypeFilter .filter-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.filter === filter);
    });

    const container = $('ovTxList');
    if (!filtered.length) {
      const emptyMsg =
        mode === 'day'
          ? state.overview.txDate === today
            ? 'Hôm nay chưa có giao dịch nào.'
            : 'Ngày ' + formatDateVN(state.overview.txDate) + ' không có giao dịch.'
          : bills.length
            ? 'Không có giao dịch nào ghi trong tháng này.'
            : 'Không có giao dịch nào phù hợp bộ lọc.';
      container.innerHTML = billsHtml + '<div class="empty-hint">' + escapeHtml(emptyMsg) + '</div>';
      return;
    }

    container.innerHTML = billsHtml + filtered
      .map((tx) => {
        const cat = tx.categoryId ? getCategoryById(tx.categoryId) : null;
        const ch = tx.channel ? getChannelById(tx.channel) : null;
        const ownerName = getMemberName(tx.owner);
        const toOwnerName = getMemberName(tx.toOwner);
        const ownerColorIdx = getMemberIndex(tx.owner) % 6;

        let title = '';
        let typeBadgeClass = 'badge';
        let typeBadgeText = '';
        let amountPrefix = '';

        if (tx.type === 'income') {
          title = cat ? cat.name : 'Thu nhập';
          typeBadgeClass = 'badge badge-income';
          typeBadgeText = 'Thu';
          amountPrefix = '+';
        } else if (tx.type === 'expense') {
          title = cat ? cat.name : 'Chi tiêu';
          typeBadgeClass = 'badge badge-expense';
          typeBadgeText = 'Chi';
          amountPrefix = '-';
        } else if (tx.type === 'transfer') {
          title = 'Chuyển: ' + ownerName + ' → ' + toOwnerName;
          typeBadgeClass = 'badge badge-transfer';
          typeBadgeText = 'Chuyển nhau';
          amountPrefix = '';
        } else if (tx.type === 'bill_pay') {
          title = 'Trả nợ ' + (ch ? ch.name : '') + (tx.billMonthRef ? ' (' + formatMonthVN(tx.billMonthRef) + ')' : '');
          typeBadgeClass = 'badge badge-bill';
          typeBadgeText = 'Trả nợ';
          amountPrefix = '-';
        }

        const extraBadges = [];
        extraBadges.push('<span class="' + typeBadgeClass + '">' + escapeHtml(typeBadgeText) + '</span>');
        if (tx.type !== 'transfer') {
          extraBadges.push(
            '<span class="badge" style="' +
              memberTagStyle(tx.owner, ownerColorIdx) +
              '">' +
              escapeHtml(ownerName) +
              '</span>'
          );
        }
        if (ch && tx.type === 'expense') {
          extraBadges.push('<span class="badge">' + escapeHtml(ch.name) + '</span>');
        }
        if (tx.type === 'expense' && tx.firstBillMonth) {
          const instText = tx.installments > 1 ? tx.installments + ' kỳ · ' : '';
          extraBadges.push(
            '<span class="badge">' +
              escapeHtml(instText + 'Sao kê ' + tx.firstBillMonth) +
              '</span><span class="badge">Tính chi theo kỳ sao kê</span>'
          );
        }

        const noteHtml = tx.note ? '<div class="tx-note">' + escapeHtml(tx.note) + '</div>' : '';

        const catDotHtml =
          cat && (tx.type === 'income' || tx.type === 'expense')
            ? '<span class="cat-color-dot" style="background:' + getCategoryColor(cat, 0) + '"></span>'
            : '';

        return (
          '<div class="tx-item">' +
          '<div class="tx-row-top">' +
          '<div class="tx-main-info">' +
          '<div class="tx-title">' +
          catDotHtml +
          escapeHtml(title) +
          '</div>' +
          '<div class="tx-badges">' +
          extraBadges.join('') +
          '</div>' +
          '</div>' +
          '<div class="tx-amount ' +
          escapeHtml(tx.type) +
          '">' +
          escapeHtml(amountPrefix + formatVnd(tx.amount)) +
          '</div>' +
          '</div>' +
          noteHtml +
          '<div class="tx-footer">' +
          '<span>' +
          escapeHtml(formatDateVN(tx.date)) +
          '</span>' +
          '<div class="tx-actions">' +
          '<button type="button" class="tx-act-btn" data-edit-tx="' +
          escapeHtml(tx.id) +
          '">Sửa</button>' +
          '<button type="button" class="tx-act-btn danger" data-del-tx="' +
          escapeHtml(tx.id) +
          '">Xóa</button>' +
          '</div>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  // ==================== FINANCIAL TERM INFO TIPS ("!") ====================
  const INFO_TIPS = {
    pay_kind: {
      title: '2 loại phương thức thanh toán',
      body: '• Trả trước (dùng ngay): trừ thẳng số dư ngay khi chi (tiền mặt, chuyển khoản, ví điện tử, thẻ ghi nợ...).\n• Dùng trước, trả sau: ghi vào dư nợ & chia kỳ sao kê (thẻ tín dụng, ví trả sau, mua trước trả sau...).'
    },
    old_debt: {
      title: 'Dư nợ cũ',
      body: 'Dùng cho khoản trả sau bạn đã mua từ trước khi dùng app. Hệ thống tự lùi ngày giao dịch để khớp kỳ sao kê và khóa lãi 0% (không tính trùng lãi).'
    },
    deferred_debt: {
      title: 'Dư nợ trả sau',
      body: 'Tổng số tiền (gốc + lãi dự kiến) của toàn bộ các khoản dùng trước trả sau chưa thanh toán.'
    },
    cutoff_day: {
      title: 'Ngày chốt sao kê',
      body: 'Giao dịch mua từ ngày chốt trở về trước sẽ tính vào kỳ gần nhất; mua sau ngày chốt sẽ tự động dời sang kỳ sao kê kế tiếp.'
    },
    due_offset: {
      title: 'Cộng tháng đến hạn',
      body: 'Số tháng cộng thêm từ tháng chốt để ra tháng phải thanh toán (ví dụ: +1 nghĩa là chốt tháng này, thanh toán vào tháng sau).'
    },
    monthly_rate: {
      title: 'Lãi suất / tháng (%)',
      body: 'Công thức trả góp mỗi kỳ = (Gốc ÷ số kỳ) + (Gốc × lãi suất/tháng). Nhập 0 nếu trả góp 0% lãi.'
    },
    budget_fixed: {
      title: 'Chi cố định / tháng',
      body: 'Mức chi sinh hoạt dự kiến hàng tháng dùng để tính dự báo 6 tháng tới. Không tự nhân các khoản chi đột biến 1 lần.'
    },
    budget_warn: {
      title: 'Ngưỡng cảnh báo (%)',
      body: 'Khi tổng chi trong tháng vượt tỷ lệ % này so với thu nhập cố định, app sẽ hiện cảnh báo trên trang Tổng quan.'
    },
    projected_expense: {
      title: 'Dự chi (chưa tính Thực chi)',
      body: 'Gồm các khoản phải chuẩn bị tiền nhưng chưa chi tiền mặt ngay: sao kê trả sau đến hạn trong tháng + chi phí cố định hàng tháng + kỳ trả nợ có kỳ hạn. Tiền mặt/CK đã chi thực tế được tách riêng ở ô "Thực chi".'
    },
    fixed_costs_list: {
      title: 'Chi phí cố định hàng tháng',
      body: 'Các khoản lặp lại đều đặn mỗi tháng (tiền nhà, điện nước, internet, gói đăng ký...). Mọi tháng tương lai sẽ tự động cộng tổng các khoản đang bật vào Dự chi để tính chính xác thu nhập ròng tương lai.'
    },
    future_cashflow: {
      title: 'Biểu đồ Dự thu & Dự chi tương lai',
      body: '• Dự thu = Thu nhập cố định (Setting) + Kỳ thu nợ cho mượn.\n• Dự chi = Chi phí cố định + Sao kê trả sau đến hạn + Kỳ trả nợ mượn.\n• Đường nét đứt xanh dương thể hiện số dư tích lũy qua từng tháng.'
    },
    savings_jar: {
      title: 'Hũ tiết kiệm',
      body: 'Tạo các hũ mục tiêu riêng (du lịch, quỹ dự phòng, mua đồ...). Khi nạp/rút có thể chọn đồng thời ghi vào dòng tiền mặt hoặc chỉ theo dõi riêng trong hũ.'
    },
    term_loan: {
      title: 'Mượn nợ có kỳ hạn',
      body: '• Mượn nợ (Đi vay): tự động cộng kỳ trả hàng tháng vào Dự chi tương lai.\n• Cho mượn: tự động cộng kỳ thu hàng tháng vào Dự thu tương lai.\nLãi suất 0% sẽ tính đúng 0 ₫ tiền lãi.'
    }
  };

  function openInfoTip(key) {
    const tip = INFO_TIPS[key];
    const backdrop = $('infoTipBackdrop');
    if (!tip || !backdrop) return;
    $('infoTipTitle').textContent = tip.title;
    $('infoTipBody').textContent = tip.body;
    backdrop.classList.remove('hidden');
  }

  function closeInfoTip() {
    const backdrop = $('infoTipBackdrop');
    if (backdrop) backdrop.classList.add('hidden');
  }

  // ==================== TAB 3: DEFERRED (TRẢ SAU) ====================
  function renderDeferred() {
    const deferredChannels = getDeferredChannels();

    // Update filter dropdown
    const filterSelect = $('deferredChannelFilter');
    const prevFilter = state.deferred.channelFilter;
    filterSelect.innerHTML =
      '<option value="all">Tất cả trả sau</option>' +
      deferredChannels
        .map((c) => '<option value="' + escapeHtml(c.id) + '">' + escapeHtml(c.name) + '</option>')
        .join('');
    filterSelect.value =
      prevFilter === 'all' || deferredChannels.some((c) => c.id === prevFilter) ? prevFilter : 'all';
    state.deferred.channelFilter = filterSelect.value;

    // Sync active month-range button (3T / 6T / 12T)
    document.querySelectorAll('#deferredRangeSwitch [data-sched-months]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.schedMonths) === Number(state.deferred.monthsCount || 3));
    });

    // Update calculator channel dropdown
    const calcSelect = $('calcChannel');
    const prevCalcCh = calcSelect.value;
    calcSelect.innerHTML = deferredChannels.length
      ? deferredChannels
          .map((c) => '<option value="' + escapeHtml(c.id) + '">' + escapeHtml(c.name) + '</option>')
          .join('')
      : '<option value="">Chưa có trả sau</option>';
    if (prevCalcCh && deferredChannels.some((c) => c.id === prevCalcCh)) {
      calcSelect.value = prevCalcCh;
    }

    renderDeferredChannelCards(deferredChannels);
    renderFixedCosts();
    renderDeferredForecastCard();
    renderSchedule12Months();
    renderInstallmentCalculator();
  }

  // ==================== FIXED COSTS (TRẢ SAU TAB) ====================
  function renderFixedCosts() {
    const listEl = $('fixedCostsList');
    const subEl = $('fixedCostsTotalSub');
    if (!listEl) return;

    const costs = getFixedCosts();
    const activeTotal = getActiveFixedCostsTotal();
    if (subEl) {
      subEl.textContent = formatVnd(activeTotal) + ' / tháng';
    }

    if (!costs.length) {
      listEl.innerHTML =
        '<div class="empty-hint">Chưa có chi phí cố định (nhà trọ, điện nước, internet...). Bấm "+ Thêm" để tính tự động vào Dự chi tương lai.</div>';
      return;
    }

    listEl.innerHTML = costs
      .map((fc) => {
        const isActive = fc.active !== false;
        const ownerLabel = fc.owner && fc.owner !== 'shared' ? getMemberName(fc.owner) : 'Chung';
        return (
          '<div class="manage-row' + (isActive ? '' : ' is-inactive') + '">' +
          '<div class="manage-info">' +
          '<div class="manage-title">' +
          escapeHtml(fc.name) +
          '</div>' +
          '<div class="manage-sub">' +
          escapeHtml(formatVnd(fc.amount) + ' / tháng · Ngày ' + (fc.dueDay || 1) + ' · ' + ownerLabel) +
          '</div>' +
          '</div>' +
          '<div class="manage-actions">' +
          '<button type="button" class="fc-toggle-btn' + (isActive ? ' is-on' : '') + '" data-toggle-fc="' +
          escapeHtml(fc.id) +
          '">' +
          (isActive ? 'Bật' : 'Tắt') +
          '</button>' +
          '<button type="button" class="tx-act-btn" data-edit-fc="' +
          escapeHtml(fc.id) +
          '">Sửa</button>' +
          '<button type="button" class="tx-act-btn danger" data-del-fc="' +
          escapeHtml(fc.id) +
          '">Xóa</button>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function openFixedCostModal(existingFc) {
    const fc = existingFc || {
      id: '',
      name: '',
      amount: 0,
      dueDay: 5,
      categoryId: '',
      owner: 'shared',
      active: true,
      note: ''
    };
    const members = getMembers();
    const expCats = state.data.categories.filter((c) => c.type === 'expense' && c.active !== false);

    const html =
      '<form id="fcForm" class="stack-sm">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mFcName">Tên chi phí cố định</label>' +
      '<input type="text" id="mFcName" class="input" maxlength="80" value="' +
      escapeHtml(fc.name) +
      '" placeholder="Ví dụ: Tiền nhà, Internet, Gửi xe..." required>' +
      '</div>' +
      '<div class="grid-2">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mFcAmount">Số tiền / tháng (VND)</label>' +
      '<input type="text" id="mFcAmount" class="input" inputmode="numeric" value="' +
      (fc.amount > 0 ? escapeHtml(formatNumberDots(fc.amount)) : '') +
      '" required>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mFcDueDay">Ngày đóng (1–31)</label>' +
      '<input type="number" id="mFcDueDay" class="input" inputmode="numeric" min="1" max="31" value="' +
      (fc.dueDay || 5) +
      '">' +
      '</div>' +
      '</div>' +
      '<div class="grid-2">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mFcOwner">Người chi</label>' +
      '<select id="mFcOwner" class="input">' +
      '<option value="shared"' + (fc.owner === 'shared' ? ' selected' : '') + '>Chung</option>' +
      members
        .map(
          (m) =>
            '<option value="' + escapeHtml(m.id) + '"' + (fc.owner === m.id ? ' selected' : '') + '>' + escapeHtml(m.name) + '</option>'
        )
        .join('') +
      '</select>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mFcCat">Danh mục</label>' +
      '<select id="mFcCat" class="input">' +
      '<option value="">Không chọn</option>' +
      expCats
        .map(
          (c) =>
            '<option value="' + escapeHtml(c.id) + '"' + (fc.categoryId === c.id ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>'
        )
        .join('') +
      '</select>' +
      '</div>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mFcNote">Ghi chú</label>' +
      '<input type="text" id="mFcNote" class="input" maxlength="300" value="' +
      escapeHtml(fc.note || '') +
      '" placeholder="Không bắt buộc">' +
      '</div>' +
      '<label class="switch-label">' +
      '<input type="checkbox" id="mFcActive"' + (fc.active !== false ? ' checked' : '') + '>' +
      '<span>Tính vào Dự chi hàng tháng</span>' +
      '</label>' +
      '<button type="submit" class="btn btn-primary btn-block">Lưu chi phí cố định</button>' +
      '</form>';

    openModal(fc.id ? 'Sửa chi phí cố định' : 'Thêm chi phí cố định', html, (body) => {
      attachNumericFormatter(body.querySelector('#mFcAmount'), false);
      body.querySelector('#fcForm').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const name = body.querySelector('#mFcName').value.trim();
        const amount = parseVndInput(body.querySelector('#mFcAmount').value);
        if (!name || amount <= 0) {
          showToast('Vui lòng nhập tên và số tiền hợp lệ.', 'error');
          return;
        }
        const record = {
          id: fc.id || makeTempId('fc'),
          name,
          amount,
          dueDay: Math.max(1, Math.min(31, parseInt(body.querySelector('#mFcDueDay').value, 10) || 1)),
          categoryId: body.querySelector('#mFcCat').value || '',
          owner: body.querySelector('#mFcOwner').value || 'shared',
          active: body.querySelector('#mFcActive').checked,
          note: body.querySelector('#mFcNote').value.trim()
        };
        const isNew = !fc.id;
        const snapshot = getFixedCosts().slice();
        if (!Array.isArray(state.data.fixedCosts)) state.data.fixedCosts = [];
        const idx = state.data.fixedCosts.findIndex((x) => x.id === record.id);
        if (idx !== -1) state.data.fixedCosts[idx] = record;
        else state.data.fixedCosts.push(record);
        saveCachedData();
        closeModal();
        renderAll();
        showToast('Đã lưu chi phí cố định.', 'success');

        enqueueBackgroundWrite(
          async () => {
            const payload = { ...record, id: isNew ? undefined : resolveServerId(record.id) };
            const res = await apiCall('saveFixedCost', payload);
            const saved = res && res.fixedCost;
            if (saved && saved.id) {
              if (isNew) tempIdToRealId[record.id] = saved.id;
              const i = state.data.fixedCosts.findIndex((x) => x.id === record.id || x.id === saved.id);
              if (i !== -1) state.data.fixedCosts[i] = saved;
              saveCachedData();
              if (state.activeTab === 'deferred') renderFixedCosts();
            }
          },
          () => {
            state.data.fixedCosts = snapshot;
          }
        );
      });
    });
  }

  // ==================== FUTURE FORECAST CHART IN TRẢ SAU TAB ====================
  function renderDeferredForecastCard() {
    const verdictEl = $('defForecastVerdict');
    const kpiEl = $('defForecastKpis');
    const chartWrap = $('defForecastChartWrap');
    const tableEl = $('defForecastTable');
    if (!verdictEl || !kpiEl || !chartWrap || !tableEl) return;

    const monthsCount = Math.max(3, Math.min(12, Number(state.deferred.forecastMonths) || 6));
    document.querySelectorAll('#deferredForecastRange [data-fc-months]').forEach((b) => {
      b.classList.toggle('active', Number(b.dataset.fcMonths) === monthsCount);
    });

    const curYM = getCurrentMonthStr();
    const balances = computeBalances();
    const curMonthDue = compute12MonthSchedule(curYM, 'all')[0].remaining;
    const overdueDue = computeOverdueTotal(curYM, 'all');
    const dueNow = curMonthDue + overdueDue;
    const startBal = balances.total - dueNow;
    const proj = buildFutureCashflowProjection(monthsCount, startBal);

    if (proj.totalIncome === 0 && proj.totalSpend === 0) {
      verdictEl.className = 'forecast-verdict neutral';
      verdictEl.textContent = 'Thêm Thu nhập cố định (Setting) hoặc Chi phí cố định để xem biểu đồ tương lai.';
      kpiEl.innerHTML = '';
      chartWrap.innerHTML = '';
      tableEl.innerHTML = '';
      return;
    }

    if (proj.avgNet > 0) {
      verdictEl.className = proj.endBalance >= 0 ? 'forecast-verdict positive' : 'forecast-verdict neutral';
      verdictEl.textContent =
        'Trung bình mỗi tháng dư +' +
        formatVnd(proj.avgNet) +
        '. Sau ' +
        monthsCount +
        ' tháng dự kiến tích lũy ' +
        formatVnd(proj.endBalance) +
        '.';
    } else if (proj.avgNet < 0) {
      verdictEl.className = 'forecast-verdict negative';
      verdictEl.textContent =
        'Dự chi cao hơn dự thu khoảng ' +
        formatVnd(Math.abs(proj.avgNet)) +
        '/tháng' +
        (proj.firstNegativeMonth ? ' — hụt từ ' + formatMonthVN(proj.firstNegativeMonth) + '.' : '.');
    } else {
      verdictEl.className = 'forecast-verdict neutral';
      verdictEl.textContent = 'Dự thu vừa bằng dự chi mỗi tháng (~0 ₫ dư).';
    }

    kpiEl.innerHTML =
      '<div class="burn-box"><span>Dự thu TB / tháng</span><strong style="color:var(--income)">' +
      escapeHtml(formatVnd(proj.avgIncome)) +
      '</strong></div>' +
      '<div class="burn-box"><span>Dự chi TB / tháng</span><strong style="color:var(--expense)">' +
      escapeHtml(formatVnd(proj.avgSpend)) +
      '</strong></div>' +
      '<div class="burn-box"><span>Dư / Thiếu TB</span><strong style="color:' +
      (proj.avgNet >= 0 ? 'var(--income)' : 'var(--expense)') +
      '">' +
      escapeHtml((proj.avgNet >= 0 ? '+' : '') + formatVnd(proj.avgNet)) +
      '</strong></div>' +
      '<div class="burn-box"><span>Tích lũy sau ' +
      monthsCount +
      'T</span><strong style="color:' +
      (proj.endBalance >= 0 ? 'var(--primary-text)' : 'var(--expense)') +
      '">' +
      escapeHtml(formatVnd(proj.endBalance)) +
      '</strong></div>';

    // Dual stacked bar (Dự thu vs Chi cố định + Sao kê + Nợ kỳ hạn) + cumulative net line sparkline
    const rows = proj.rows;
    const W = 460;
    const H = 188;
    const padL = 42;
    const padR = 10;
    const padT = 16;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const colW = plotW / rows.length;
    const maxV = Math.max(1, proj.maxBarVal);

    const gridHtml = [0, 0.5, 1]
      .map((t) => {
        const y = padT + plotH * (1 - t);
        return (
          '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) +
          '" stroke="var(--border)" stroke-dasharray="' + (t === 0 ? '0' : '3,3') + '" stroke-width="1"/>' +
          '<text x="' + (padL - 4) + '" y="' + (y + 3).toFixed(1) + '" text-anchor="end" font-size="9" fill="var(--text-muted)">' +
          escapeHtml(formatAxisTick(Math.round(maxV * t))) + '</text>'
        );
      })
      .join('');

    const barsHtml = rows
      .map((r, idx) => {
        const x0 = padL + idx * colW;
        const bw = Math.max(5, Math.min(18, (colW - 10) / 2));
        const gap = Math.max(2, bw * 0.2);
        const startX = x0 + (colW - (bw * 2 + gap)) / 2;
        const spendX = startX + bw + gap;

        const hInc = r.income > 0 ? Math.max(2, (r.income / maxV) * plotH) : 0;
        const hLiv = r.living > 0 ? Math.max(2, (r.living / maxV) * plotH) : 0;
        const hDef = r.deferred > 0 ? Math.max(2, (r.deferred / maxV) * plotH) : 0;
        const hLoan = r.loanBorrow > 0 ? Math.max(2, (r.loanBorrow / maxV) * plotH) : 0;

        const showLbl = rows.length <= 6 || idx % 2 === 0 || idx === rows.length - 1;
        return (
          (hInc > 0 ? '<rect x="' + startX.toFixed(1) + '" y="' + (padT + plotH - hInc).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hInc.toFixed(1) + '" rx="2" fill="#059669"/>' : '') +
          (hLiv > 0 ? '<rect x="' + spendX.toFixed(1) + '" y="' + (padT + plotH - hLiv).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hLiv.toFixed(1) + '" rx="1.5" fill="#dc2626"/>' : '') +
          (hDef > 0 ? '<rect x="' + spendX.toFixed(1) + '" y="' + (padT + plotH - hLiv - hDef).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hDef.toFixed(1) + '" rx="1.5" fill="#f59e0b"/>' : '') +
          (hLoan > 0 ? '<rect x="' + spendX.toFixed(1) + '" y="' + (padT + plotH - hLiv - hDef - hLoan).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + hLoan.toFixed(1) + '" rx="1.5" fill="#7c3aed"/>' : '') +
          (showLbl
            ? '<text x="' + (x0 + colW / 2).toFixed(1) + '" y="' + (H - 7) + '" text-anchor="middle" font-size="9.5" font-weight="' +
              (r.net < 0 ? '800' : '600') + '" fill="' + (r.net < 0 ? 'var(--expense)' : 'var(--text-muted)') + '">' +
              escapeHtml(r.shortLabel) + '</text>'
            : '')
        );
      })
      .join('');

    // Dashed cumulative balance line overlaid cleanly using its own min..max scale
    const balVals = rows.map((r) => r.projectedBalance);
    const minB = Math.min(...balVals);
    const maxB = Math.max(...balVals);
    const spanB = Math.max(1, maxB - minB);
    const linePts = rows
      .map((r, idx) => {
        const cx = padL + idx * colW + colW / 2;
        const cy = padT + 6 + (plotH - 12) * (1 - (r.projectedBalance - minB) / spanB);
        return cx.toFixed(1) + ',' + cy.toFixed(1);
      })
      .join(' ');
    const lineHtml =
      '<polyline points="' + linePts + '" fill="none" stroke="#2563eb" stroke-width="2" stroke-dasharray="4,3"/>' +
      rows
        .map((r, idx) => {
          const cx = padL + idx * colW + colW / 2;
          const cy = padT + 6 + (plotH - 12) * (1 - (r.projectedBalance - minB) / spanB);
          return '<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="2.8" fill="#2563eb"/>';
        })
        .join('');

    chartWrap.innerHTML =
      '<div class="forecast-legend-row">' +
      '<span class="forecast-legend-item"><i class="forecast-legend-swatch" style="background:#059669"></i>Dự thu</span>' +
      '<span class="forecast-legend-item"><i class="forecast-legend-swatch" style="background:#dc2626"></i>Cố định</span>' +
      '<span class="forecast-legend-item"><i class="forecast-legend-swatch" style="background:#f59e0b"></i>Sao kê</span>' +
      '<span class="forecast-legend-item"><i class="forecast-legend-swatch" style="background:#7c3aed"></i>Nợ kỳ hạn</span>' +
      '<span class="forecast-legend-item"><i class="forecast-legend-swatch" style="background:#2563eb"></i>Tích lũy</span>' +
      '</div>' +
      '<svg class="chart-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Biểu đồ dự thu dự chi tương lai">' +
      gridHtml + barsHtml + lineHtml + '</svg>';

    tableEl.innerHTML = rows
      .map((r) => {
        const parts = [];
        if (r.living > 0) parts.push('Cố định ' + formatVnd(r.living));
        if (r.deferred > 0) parts.push('Sao kê ' + formatVnd(r.deferred));
        if (r.loanBorrow > 0) parts.push('Nợ ' + formatVnd(r.loanBorrow));
        return (
          '<div class="forecast-row">' +
          '<div class="forecast-row-top"><strong>' + escapeHtml(formatMonthVN(r.ym)) + '</strong>' +
          '<strong style="color:' + (r.net >= 0 ? 'var(--income)' : 'var(--expense)') + '">' +
          escapeHtml((r.net >= 0 ? 'Dư +' : 'Thiếu ') + formatVnd(r.net)) + '</strong></div>' +
          '<div class="forecast-row-sub"><span>Dự thu ' + escapeHtml(formatVnd(r.income)) +
          (parts.length ? ' · ' + escapeHtml(parts.join(' + ')) : '') +
          '</span><span style="font-weight:700;color:' + (r.projectedBalance >= 0 ? 'var(--text)' : 'var(--expense)') +
          '">Tích lũy: ' + escapeHtml(formatVnd(r.projectedBalance)) + '</span></div></div>'
        );
      })
      .join('');
  }

  // ==================== TAB 4: HŨ TIẾT KIỆM & MƯỢN NỢ CÓ KỲ HẠN ====================
  function renderGoals() {
    const view = state.goals.view === 'loans' ? 'loans' : 'jars';
    document.querySelectorAll('#goalsSubTabSwitch [data-goals-view]').forEach((b) => {
      b.classList.toggle('active', b.dataset.goalsView === view);
    });
    if ($('goalsJarsPanel')) $('goalsJarsPanel').classList.toggle('hidden', view !== 'jars');
    if ($('goalsLoansPanel')) $('goalsLoansPanel').classList.toggle('hidden', view !== 'loans');

    renderJars();
    renderLoans();
  }

  function renderJars() {
    const listEl = $('jarsList');
    if (!listEl) return;
    const jars = getJars();
    const totalSaved = jars.reduce((s, j) => s + Math.max(0, Math.round(Number(j.currentAmount) || 0)), 0);
    const totalTarget = jars.reduce((s, j) => s + Math.max(0, Math.round(Number(j.targetAmount) || 0)), 0);
    const totalPct = totalTarget > 0 ? Math.min(100, Math.round((totalSaved / totalTarget) * 100)) : 0;

    if ($('jarsTotalSaved')) $('jarsTotalSaved').textContent = formatVnd(totalSaved);
    if ($('jarsTotalTargetLabel')) $('jarsTotalTargetLabel').textContent = 'Mục tiêu: ' + formatVnd(totalTarget);
    if ($('jarsTotalPctLabel')) $('jarsTotalPctLabel').textContent = totalPct + '%';
    if ($('jarsTotalBar')) $('jarsTotalBar').style.width = totalPct + '%';

    if (!jars.length) {
      listEl.innerHTML =
        '<div class="card empty-hint">Chưa có hũ tiết kiệm nào. Bấm "+ Tạo hũ tiết kiệm" để bắt đầu tích lũy!</div>';
      return;
    }

    const curYM = getCurrentMonthStr();
    listEl.innerHTML = jars
      .map((j) => {
        const saved = Math.max(0, Math.round(Number(j.currentAmount) || 0));
        const target = Math.max(0, Math.round(Number(j.targetAmount) || 0));
        const pct = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
        const remain = Math.max(0, target - saved);
        const color = isValidHexColor(j.color) ? j.color : '#0f766e';
        const ownerLabel = j.owner && j.owner !== 'shared' ? getMemberName(j.owner) : 'Chung';

        let planNote = '';
        if (remain <= 0 && target > 0) {
          planNote = 'Đã đạt mục tiêu 🎉';
        } else if (j.targetDate && /^\d{4}-\d{2}/.test(j.targetDate)) {
          const mLeft = Math.max(1, monthsBetweenYM(curYM, j.targetDate.slice(0, 7)));
          const needPerMonth = Math.ceil(remain / mLeft);
          planNote = 'Hạn ' + formatDateVN(j.targetDate) + ' · cần ~' + formatVnd(needPerMonth) + '/tháng';
        } else if (Number(j.monthlyPlan) > 0) {
          const mEst = Math.ceil(remain / Number(j.monthlyPlan));
          planNote = 'Góp ' + formatVnd(j.monthlyPlan) + '/tháng (~' + mEst + ' tháng nữa)';
        }

        return (
          '<div class="card jar-card" style="--jar-color:' + color + '">' +
          '<div class="jar-head">' +
          '<div><div class="jar-title">' + escapeHtml(j.name) + '</div>' +
          '<div class="jar-meta">' + escapeHtml(ownerLabel + (planNote ? ' · ' + planNote : '')) + '</div></div>' +
          '<span class="badge" style="background:' + color + '20;color:' + color + '">' + pct + '%</span>' +
          '</div>' +
          '<div class="jar-amounts">' +
          '<strong class="jar-saved">' + escapeHtml(formatVnd(saved)) + '</strong>' +
          '<span class="jar-target">/ ' + escapeHtml(formatVnd(target)) + '</span>' +
          '</div>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;background:' + color + '"></div></div>' +
          (j.note ? '<div class="jar-meta">' + escapeHtml(j.note) + '</div>' : '') +
          '<div class="jar-actions">' +
          '<button type="button" class="btn btn-sm btn-primary" data-jar-deposit="' + escapeHtml(j.id) + '">+ Nạp</button>' +
          '<button type="button" class="btn btn-sm btn-secondary" data-jar-withdraw="' + escapeHtml(j.id) + '">− Rút</button>' +
          '<button type="button" class="tx-act-btn" data-edit-jar="' + escapeHtml(j.id) + '">Sửa</button>' +
          '<button type="button" class="tx-act-btn danger" data-del-jar="' + escapeHtml(j.id) + '">Xóa</button>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function openJarModal(existingJar) {
    const j = existingJar || {
      id: '',
      name: '',
      targetAmount: 10000000,
      currentAmount: 0,
      monthlyPlan: 0,
      targetDate: '',
      owner: 'shared',
      color: '#0f766e',
      note: ''
    };
    let selectedColor = isValidHexColor(j.color) ? j.color.toLowerCase() : '#0f766e';
    const members = getMembers();

    const html =
      '<form id="jarForm" class="stack-sm">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mJarName">Tên hũ tiết kiệm</label>' +
      '<input type="text" id="mJarName" class="input" maxlength="80" value="' + escapeHtml(j.name) + '" placeholder="Ví dụ: Quỹ dự phòng, Du lịch..." required>' +
      '</div>' +
      '<div class="grid-2">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mJarTarget">Mục tiêu (VND)</label>' +
      '<input type="text" id="mJarTarget" class="input" inputmode="numeric" value="' + (j.targetAmount > 0 ? escapeHtml(formatNumberDots(j.targetAmount)) : '') + '" required>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mJarCurrent">Đã có (VND)</label>' +
      '<input type="text" id="mJarCurrent" class="input" inputmode="numeric" value="' + (j.currentAmount > 0 ? escapeHtml(formatNumberDots(j.currentAmount)) : '') + '">' +
      '</div>' +
      '</div>' +
      '<div class="grid-2 grid-2-mobile-stack">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mJarMonthly">Góp dự kiến / tháng</label>' +
      '<input type="text" id="mJarMonthly" class="input" inputmode="numeric" value="' + (j.monthlyPlan > 0 ? escapeHtml(formatNumberDots(j.monthlyPlan)) : '') + '" placeholder="Không bắt buộc">' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mJarDate">Ngày mục tiêu</label>' +
      '<input type="date" id="mJarDate" class="input" value="' + escapeHtml(j.targetDate || '') + '">' +
      '</div>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mJarOwner">Sở hữu</label>' +
      '<select id="mJarOwner" class="input">' +
      '<option value="shared"' + (j.owner === 'shared' ? ' selected' : '') + '>Chung</option>' +
      members.map((m) => '<option value="' + escapeHtml(m.id) + '"' + (j.owner === m.id ? ' selected' : '') + '>' + escapeHtml(m.name) + '</option>').join('') +
      '</select>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm">Màu hũ</label>' +
      '<div id="mJarColorPicker"></div>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mJarNote">Ghi chú</label>' +
      '<input type="text" id="mJarNote" class="input" maxlength="300" value="' + escapeHtml(j.note || '') + '" placeholder="Không bắt buộc">' +
      '</div>' +
      '<button type="submit" class="btn btn-primary btn-block">Lưu hũ tiết kiệm</button>' +
      '</form>';

    openModal(j.id ? 'Sửa hũ tiết kiệm' : 'Tạo hũ tiết kiệm', html, (body) => {
      attachNumericFormatter(body.querySelector('#mJarTarget'), false);
      attachNumericFormatter(body.querySelector('#mJarCurrent'), false);
      attachNumericFormatter(body.querySelector('#mJarMonthly'), false);
      mountGradientColorPicker(body.querySelector('#mJarColorPicker'), {
        initialHex: selectedColor,
        onChange: (hex) => { selectedColor = hex; }
      });

      body.querySelector('#jarForm').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const name = body.querySelector('#mJarName').value.trim();
        const targetAmount = parseVndInput(body.querySelector('#mJarTarget').value);
        if (!name || targetAmount <= 0) {
          showToast('Vui lòng nhập tên hũ và mục tiêu lớn hơn 0.', 'error');
          return;
        }
        const record = {
          id: j.id || makeTempId('jar'),
          name,
          targetAmount,
          currentAmount: parseVndInput(body.querySelector('#mJarCurrent').value),
          monthlyPlan: parseVndInput(body.querySelector('#mJarMonthly').value),
          targetDate: body.querySelector('#mJarDate').value || '',
          owner: body.querySelector('#mJarOwner').value || 'shared',
          color: selectedColor,
          note: body.querySelector('#mJarNote').value.trim(),
          createdAt: j.createdAt || getNowStr()
        };
        const isNew = !j.id;
        const snapshot = getJars().slice();
        if (!Array.isArray(state.data.jars)) state.data.jars = [];
        const idx = state.data.jars.findIndex((x) => x.id === record.id);
        if (idx !== -1) state.data.jars[idx] = record;
        else state.data.jars.push(record);
        pushRecentColor(selectedColor);
        saveCachedData();
        closeModal();
        renderGoals();
        showToast('Đã lưu hũ tiết kiệm.', 'success');

        enqueueBackgroundWrite(
          async () => {
            const payload = { ...record, id: isNew ? undefined : resolveServerId(record.id) };
            const res = await apiCall('saveJar', payload);
            const saved = res && res.jar;
            if (saved && saved.id) {
              if (isNew) tempIdToRealId[record.id] = saved.id;
              const i = state.data.jars.findIndex((x) => x.id === record.id || x.id === saved.id);
              if (i !== -1) state.data.jars[i] = saved;
              saveCachedData();
              if (state.activeTab === 'goals') renderJars();
            }
          },
          () => {
            state.data.jars = snapshot;
          }
        );
      });
    });
  }

  function openJarMoveModal(jar, mode) {
    const isDeposit = mode === 'deposit';
    const members = getMembers();
    const defaultOwner = jar.owner && jar.owner !== 'shared' ? jar.owner : members[0] ? members[0].id : '';
    const html =
      '<form id="jarMoveForm" class="stack-sm">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mJmAmount">' + (isDeposit ? 'Số tiền nạp vào hũ (VND)' : 'Số tiền rút ra (VND)') + '</label>' +
      '<input type="text" id="mJmAmount" class="input" inputmode="numeric" placeholder="0" required>' +
      '</div>' +
      '<label class="switch-label">' +
      '<input type="checkbox" id="mJmRecordCash">' +
      '<span>' + (isDeposit ? 'Đồng thời trừ khỏi tiền mặt / CK' : 'Đồng thời cộng về tiền mặt / CK') + '</span>' +
      '</label>' +
      '<div class="field hidden" id="mJmOwnerWrap">' +
      '<label class="field-label-sm" for="mJmOwner">Thành viên</label>' +
      '<select id="mJmOwner" class="input">' +
      members.map((m) => '<option value="' + escapeHtml(m.id) + '"' + (m.id === defaultOwner ? ' selected' : '') + '>' + escapeHtml(m.name) + '</option>').join('') +
      '</select>' +
      '</div>' +
      '<button type="submit" class="btn btn-primary btn-block">' + (isDeposit ? 'Nạp vào hũ' : 'Rút khỏi hũ') + '</button>' +
      '</form>';

    openModal((isDeposit ? 'Nạp: ' : 'Rút: ') + jar.name, html, (body) => {
      attachNumericFormatter(body.querySelector('#mJmAmount'), false);
      const cb = body.querySelector('#mJmRecordCash');
      const ownerWrap = body.querySelector('#mJmOwnerWrap');
      cb.addEventListener('change', () => ownerWrap.classList.toggle('hidden', !cb.checked || !members.length));

      body.querySelector('#jarMoveForm').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const amt = parseVndInput(body.querySelector('#mJmAmount').value);
        if (amt <= 0) {
          showToast('Vui lòng nhập số tiền lớn hơn 0.', 'error');
          return;
        }
        const cur = Math.max(0, Math.round(Number(jar.currentAmount) || 0));
        if (!isDeposit && amt > cur) {
          showToast('Số tiền rút vượt quá số dư trong hũ.', 'error');
          return;
        }
        const nextAmount = isDeposit ? cur + amt : cur - amt;
        const snapshot = getJars().slice();
        const updated = { ...jar, currentAmount: nextAmount };
        const idx = state.data.jars.findIndex((x) => x.id === jar.id);
        if (idx !== -1) state.data.jars[idx] = updated;

        const alsoCash = cb.checked && members.length > 0;
        const cashOwner = body.querySelector('#mJmOwner') ? body.querySelector('#mJmOwner').value : defaultOwner;
        let cashTx = null;
        if (alsoCash) {
          cashTx = {
            id: makeTempId('tx'),
            date: getTodayStr(),
            type: isDeposit ? 'expense' : 'income',
            amount: amt,
            owner: cashOwner,
            toOwner: '',
            categoryId: '',
            methodId: 'pm_cash',
            channel: 'ch_cash',
            installments: 1,
            monthlyRate: 0,
            firstBillMonth: '',
            lastBillMonth: '',
            monthlyPayment: 0,
            note: (isDeposit ? 'Nạp hũ: ' : 'Rút hũ: ') + jar.name,
            billMonthRef: '',
            createdAt: getNowStr()
          };
          state.data.transactions.push(cashTx);
        }

        saveCachedData();
        closeModal();
        renderAll();
        showToast(isDeposit ? 'Đã nạp ' + formatVnd(amt) + ' vào hũ!' : 'Đã rút ' + formatVnd(amt) + ' từ hũ!', 'success');

        if (cashTx) enqueueAddTx(cashTx);
        enqueueBackgroundWrite(
          async () => {
            await apiCall('saveJar', { ...updated, id: resolveServerId(updated.id) });
          },
          () => {
            state.data.jars = snapshot;
          }
        );
      });
    });
  }

  function renderLoans() {
    const listEl = $('loansList');
    if (!listEl) return;
    const loans = getLoans();
    const curYM = getCurrentMonthStr();

    let borrowRemTotal = 0;
    let lendRemTotal = 0;
    for (const loan of loans) {
      const s = computeLoanSchedule(loan);
      if (loan.direction === 'lend') lendRemTotal += s.remainingAmount;
      else borrowRemTotal += s.remainingAmount;
    }
    const curDues = computeLoanDuesForMonth(curYM);
    if ($('loansBorrowTotal')) $('loansBorrowTotal').textContent = formatVnd(borrowRemTotal);
    if ($('loansLendTotal')) $('loansLendTotal').textContent = formatVnd(lendRemTotal);
    if ($('loansBorrowMonth')) $('loansBorrowMonth').textContent = formatVnd(curDues.borrowDue);
    if ($('loansLendMonth')) $('loansLendMonth').textContent = formatVnd(curDues.lendDue);

    const dirFilter = state.goals.loanDir || 'all';
    document.querySelectorAll('#loansDirFilter [data-loan-dir]').forEach((b) => {
      b.classList.toggle('active', b.dataset.loanDir === dirFilter);
    });

    const filtered = dirFilter === 'all' ? loans : loans.filter((l) => l.direction === dirFilter);
    if (!filtered.length) {
      listEl.innerHTML =
        '<div class="card empty-hint">Chưa có khoản mượn nợ có kỳ hạn nào. Bấm "+ Thêm" để theo dõi lịch trả/thu tự động.</div>';
      return;
    }

    listEl.innerHTML = filtered
      .map((loan) => {
        const isLend = loan.direction === 'lend';
        const sched = computeLoanSchedule(loan);
        const isSettled = sched.remainingAmount <= 0 || sched.paidCount >= sched.termMonths;
        const pct = Math.min(100, Math.round((sched.paidCount / sched.termMonths) * 100));

        const termsHtml = sched.terms
          .map(
            (t) =>
              '<div class="loan-sched-row' + (t.isPaid ? ' is-paid' : t.isNext ? ' is-next' : '') + '">' +
              '<span>Kỳ ' + t.termIndex + '/' + sched.termMonths + ' · ' + escapeHtml(formatMonthVN(t.ym)) + '</span>' +
              '<strong>' + escapeHtml(formatVnd(t.amount)) + (t.isPaid ? ' ✓' : '') + '</strong>' +
              '</div>'
          )
          .join('');

        return (
          '<div class="card loan-card ' + (isLend ? 'is-lend' : 'is-borrow') + (isSettled ? ' is-settled' : '') + '">' +
          '<div class="loan-head">' +
          '<div><div class="loan-title">' + escapeHtml(loan.name) + '</div>' +
          '<div class="loan-sub">' +
          escapeHtml(
            (loan.counterparty ? loan.counterparty + ' · ' : '') +
              'Ngày ' + (loan.dueDay || 15) + ' · Lãi ' + formatRatePct(sched.rate) + '%/tháng'
          ) +
          '</div></div>' +
          '<span class="badge ' + (isLend ? 'badge-income' : 'badge-expense') + '">' +
          (isSettled ? 'Đã tất toán' : isLend ? 'Cho mượn' : 'Mượn nợ') +
          '</span>' +
          '</div>' +
          '<div class="loan-stats-row">' +
          '<div class="loan-stat"><span>Còn lại</span><strong>' + escapeHtml(formatVnd(sched.remainingAmount)) + '</strong></div>' +
          '<div class="loan-stat"><span>Mỗi kỳ</span><strong>' + escapeHtml(formatVnd(sched.baseMp)) + '</strong></div>' +
          '<div class="loan-stat"><span>Tiến độ</span><strong>' + sched.paidCount + '/' + sched.termMonths + ' kỳ</strong></div>' +
          '</div>' +
          '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%;background:' +
          (isLend ? 'var(--income)' : 'var(--expense)') + '"></div></div>' +
          (loan.note ? '<div class="loan-sub">' + escapeHtml(loan.note) + '</div>' : '') +
          '<details class="loan-sched-details"><summary>Xem lịch ' + sched.termMonths + ' kỳ</summary><div class="loan-sched-list">' +
          termsHtml + '</div></details>' +
          '<div class="jar-actions">' +
          (!isSettled && sched.nextTerm
            ? '<button type="button" class="btn btn-sm btn-primary" data-loan-pay="' + escapeHtml(loan.id) + '">' +
              (isLend ? 'Thu kỳ ' : 'Trả kỳ ') + sched.nextTerm.termIndex + '</button>'
            : '') +
          (!isSettled
            ? '<button type="button" class="btn btn-sm btn-secondary" data-loan-settle="' + escapeHtml(loan.id) + '">Tất toán</button>'
            : '') +
          '<button type="button" class="tx-act-btn" data-edit-loan="' + escapeHtml(loan.id) + '">Sửa</button>' +
          '<button type="button" class="tx-act-btn danger" data-del-loan="' + escapeHtml(loan.id) + '">Xóa</button>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function openLoanModal(existingLoan) {
    const loan = existingLoan || {
      id: '',
      name: '',
      direction: 'borrow',
      counterparty: '',
      principal: 0,
      termMonths: 6,
      monthlyRate: 0,
      startMonth: addMonthsYM(getCurrentMonthStr(), 1),
      dueDay: 15,
      paidCount: 0,
      owner: 'shared',
      note: ''
    };
    const members = getMembers();

    const html =
      '<form id="loanForm" class="stack-sm">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mLoanName">Tên khoản nợ</label>' +
      '<input type="text" id="mLoanName" class="input" maxlength="80" value="' + escapeHtml(loan.name) + '" placeholder="Ví dụ: Vay mua xe, Cho bạn mượn..." required>' +
      '</div>' +
      '<div class="grid-2">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mLoanDir">Loại</label>' +
      '<select id="mLoanDir" class="input">' +
      '<option value="borrow"' + (loan.direction !== 'lend' ? ' selected' : '') + '>Mượn nợ</option>' +
      '<option value="lend"' + (loan.direction === 'lend' ? ' selected' : '') + '>Cho mượn</option>' +
      '</select>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mLoanCounter">Đối tác / Người</label>' +
      '<input type="text" id="mLoanCounter" class="input" maxlength="80" value="' + escapeHtml(loan.counterparty || '') + '" placeholder="Tên người / Ngân hàng">' +
      '</div>' +
      '</div>' +
      '<div class="grid-2">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mLoanPrincipal">Tiền gốc (VND)</label>' +
      '<input type="text" id="mLoanPrincipal" class="input" inputmode="numeric" value="' + (loan.principal > 0 ? escapeHtml(formatNumberDots(loan.principal)) : '') + '" required>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mLoanTerms">Số kỳ (tháng)</label>' +
      '<input type="number" id="mLoanTerms" class="input" inputmode="numeric" min="1" max="120" value="' + (loan.termMonths || 6) + '">' +
      '</div>' +
      '</div>' +
      '<div class="grid-2 grid-2-mobile-stack">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mLoanStartMonth">Tháng trả kỳ đầu</label>' +
      '<input type="month" id="mLoanStartMonth" class="input" value="' + escapeHtml(loan.startMonth || getCurrentMonthStr()) + '" required>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mLoanDueDay">Ngày đến hạn (1–31)</label>' +
      '<input type="number" id="mLoanDueDay" class="input" inputmode="numeric" min="1" max="31" value="' + (loan.dueDay || 15) + '">' +
      '</div>' +
      '</div>' +
      '<div class="grid-2">' +
      '<div class="field">' +
      '<label class="field-label-sm label-with-tip" for="mLoanRate"><span>Lãi suất / tháng (%)</span><button type="button" class="info-tip-btn" data-info-tip="monthly_rate" aria-label="Giải thích lãi suất">!</button></label>' +
      '<input type="text" id="mLoanRate" class="input" inputmode="decimal" value="' + escapeHtml(formatRatePct(loan.monthlyRate || 0)) + '">' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mLoanPaidCount">Đã trả (số kỳ)</label>' +
      '<input type="number" id="mLoanPaidCount" class="input" inputmode="numeric" min="0" max="120" value="' + (loan.paidCount || 0) + '">' +
      '</div>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mLoanOwner">Sở hữu</label>' +
      '<select id="mLoanOwner" class="input">' +
      '<option value="shared"' + (loan.owner === 'shared' ? ' selected' : '') + '>Chung</option>' +
      members.map((m) => '<option value="' + escapeHtml(m.id) + '"' + (loan.owner === m.id ? ' selected' : '') + '>' + escapeHtml(m.name) + '</option>').join('') +
      '</select>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mLoanNote">Ghi chú</label>' +
      '<input type="text" id="mLoanNote" class="input" maxlength="300" value="' + escapeHtml(loan.note || '') + '" placeholder="Không bắt buộc">' +
      '</div>' +
      '<button type="submit" class="btn btn-primary btn-block">Lưu khoản nợ</button>' +
      '</form>';

    openModal(loan.id ? 'Sửa khoản nợ' : 'Thêm khoản nợ có kỳ hạn', html, (body) => {
      attachNumericFormatter(body.querySelector('#mLoanPrincipal'), false);
      body.querySelector('#loanForm').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const name = body.querySelector('#mLoanName').value.trim();
        const principal = parseVndInput(body.querySelector('#mLoanPrincipal').value);
        if (!name || principal <= 0) {
          showToast('Vui lòng nhập tên và tiền gốc lớn hơn 0.', 'error');
          return;
        }
        const termMonths = Math.max(1, Math.min(120, parseInt(body.querySelector('#mLoanTerms').value, 10) || 1));
        const paidCount = Math.max(0, Math.min(termMonths, parseInt(body.querySelector('#mLoanPaidCount').value, 10) || 0));
        const record = {
          id: loan.id || makeTempId('loan'),
          name,
          direction: body.querySelector('#mLoanDir').value === 'lend' ? 'lend' : 'borrow',
          counterparty: body.querySelector('#mLoanCounter').value.trim(),
          principal,
          termMonths,
          monthlyRate: Math.max(0, Math.min(1, parseRatePctInput(body.querySelector('#mLoanRate').value) / 100)),
          startMonth: body.querySelector('#mLoanStartMonth').value || getCurrentMonthStr(),
          dueDay: Math.max(1, Math.min(31, parseInt(body.querySelector('#mLoanDueDay').value, 10) || 15)),
          paidCount,
          owner: body.querySelector('#mLoanOwner').value || 'shared',
          note: body.querySelector('#mLoanNote').value.trim(),
          createdAt: loan.createdAt || getNowStr()
        };
        const isNew = !loan.id;
        const snapshot = getLoans().slice();
        if (!Array.isArray(state.data.loans)) state.data.loans = [];
        const idx = state.data.loans.findIndex((x) => x.id === record.id);
        if (idx !== -1) state.data.loans[idx] = record;
        else state.data.loans.push(record);
        saveCachedData();
        closeModal();
        renderAll();
        showToast('Đã lưu khoản nợ.', 'success');

        enqueueBackgroundWrite(
          async () => {
            const payload = { ...record, id: isNew ? undefined : resolveServerId(record.id) };
            const res = await apiCall('saveLoan', payload);
            const saved = res && res.loan;
            if (saved && saved.id) {
              if (isNew) tempIdToRealId[record.id] = saved.id;
              const i = state.data.loans.findIndex((x) => x.id === record.id || x.id === saved.id);
              if (i !== -1) state.data.loans[i] = saved;
              saveCachedData();
              if (state.activeTab === 'goals') renderLoans();
            }
          },
          () => {
            state.data.loans = snapshot;
          }
        );
      });
    });
  }

  async function handlePayLoanTerm(loanId, settleAll) {
    const rid = resolveServerId(loanId);
    const loan = getLoans().find((l) => l.id === loanId || l.id === rid);
    if (!loan) return;
    const sched = computeLoanSchedule(loan);
    if (!sched.nextTerm) return;
    const isLend = loan.direction === 'lend';
    const payAmt = settleAll ? sched.remainingAmount : sched.nextTerm.amount;
    const ok = await showConfirmModal({
      title: settleAll ? 'Tất toán khoản nợ?' : (isLend ? 'Xác nhận đã thu kỳ ' : 'Xác nhận đã trả kỳ ') + sched.nextTerm.termIndex + '?',
      message: loan.name + ' · ' + formatVnd(payAmt) + '. Hệ thống sẽ cập nhật tiến độ & lịch dự báo ngay.',
      confirmText: settleAll ? 'Tất toán' : 'Xác nhận',
      danger: false
    });
    if (!ok) return;

    const snapshot = getLoans().slice();
    const updated = {
      ...loan,
      paidCount: settleAll ? sched.termMonths : Math.min(sched.termMonths, sched.paidCount + 1)
    };
    const idx = state.data.loans.findIndex((x) => x.id === loan.id);
    if (idx !== -1) state.data.loans[idx] = updated;
    saveCachedData();
    renderAll();
    showToast(settleAll ? 'Đã tất toán khoản nợ!' : 'Đã cập nhật tiến độ kỳ hạn!', 'success');

    enqueueBackgroundWrite(
      async () => {
        await apiCall('saveLoan', { ...updated, id: resolveServerId(updated.id) });
      },
      () => {
        state.data.loans = snapshot;
      }
    );
  }

  function renderDeferredChannelCards(channels) {
    const container = $('deferredChannelCards');
    if (!channels.length) {
      container.innerHTML =
        '<div class="card empty-hint">Chưa có phương thức trả sau nào. Thêm ở tab Setting.</div>';
      return;
    }

    const currentYM = getCurrentMonthStr();

    container.innerHTML = channels
      .map((ch) => {
        const unpaid = computeChannelUnpaidDebt(ch.id);
        const limit = Number(ch.creditLimit) || 0;
        const available = Math.max(0, limit - unpaid);
        const pct = limit > 0 ? Math.min(100, Math.round((unpaid / limit) * 100)) : 0;

        // Current month remaining
        const curSched = compute12MonthSchedule(currentYM, ch.id)[0];
        const dueThisMonth = curSched ? curSched.remaining : 0;
        const overdue = computeOverdueTotal(currentYM, ch.id);

        return (
          '<div class="card channel-debt-card">' +
          '<div class="channel-debt-head">' +
          '<div>' +
          '<div class="channel-debt-name">' +
          escapeHtml(ch.name) +
          '</div>' +
          '<span class="section-sub">Chốt ngày ' +
          ch.cutoffDay +
          ' · Kỳ hạn +' +
          ch.dueMonthOffset +
          ' tháng</span>' +
          '</div>' +
          '<button type="button" class="btn btn-sm btn-secondary" data-pay-bill-channel="' +
          escapeHtml(ch.id) +
          '" data-pay-bill-month="' +
          escapeHtml(currentYM) +
          '" data-pay-bill-amount="' +
          dueThisMonth +
          '">Trả nợ</button>' +
          '</div>' +
          '<div class="channel-debt-stats">' +
          '<div class="stat-box"><span>Tổng dư nợ chưa trả</span><strong>' +
          escapeHtml(formatVnd(unpaid)) +
          '</strong></div>' +
          '<div class="stat-box"><span>Còn phải trả ' +
          escapeHtml(formatMonthVN(currentYM)) +
          '</span><strong>' +
          escapeHtml(formatVnd(dueThisMonth)) +
          '</strong></div>' +
          '</div>' +
          (overdue > 0
            ? '<div class="channel-overdue-note">Quá hạn các kỳ trước: ' + escapeHtml(formatVnd(overdue)) + '</div>'
            : '') +
          (limit > 0
            ? '<div class="breakdown-item">' +
              '<div class="breakdown-top"><span class="section-sub">Hạn mức: ' +
              escapeHtml(formatVnd(limit)) +
              '</span><span class="section-sub">Khả dụng: ' +
              escapeHtml(formatVnd(available)) +
              '</span></div>' +
              '<div class="progress-track"><div class="progress-fill" style="width:' +
              pct +
              '%"></div></div>' +
              '</div>'
            : '') +
          '</div>'
        );
      })
      .join('');
  }

  function renderSchedule12Months() {
    const startYM = getCurrentMonthStr();
    const limitMonths = Math.max(1, Math.min(12, Number(state.deferred.monthsCount) || 3));
    const schedule = computeOverdueMonths(startYM, state.deferred.channelFilter).concat(
      compute12MonthSchedule(startYM, state.deferred.channelFilter).slice(0, limitMonths)
    );
    const container = $('schedule12List');

    container.innerHTML = schedule
      .map((m) => {
        const isExpanded = Boolean(state.deferred.expandedMonths[m.ym]);
        const isDone = m.scheduled > 0 && m.remaining === 0;
        const statusText =
          m.scheduled === 0
            ? 'Không có kỳ hạn'
            : isDone
              ? 'Đã thanh toán đủ'
              : m.paid > 0
                ? 'Đã trả ' + formatVnd(m.paid)
                : 'Chưa thanh toán';

        let bodyHtml = '';
        if (isExpanded) {
          if (!m.groups.length) {
            bodyHtml =
              '<div class="schedule-month-body"><div class="empty-hint">Không có khoản trả sau trong tháng này.</div></div>';
          } else {
            bodyHtml =
              '<div class="schedule-month-body">' +
              m.groups
                .map((g) => {
                  const itemsHtml = g.items
                    .map((item) => {
                      const cat = item.tx.categoryId ? getCategoryById(item.tx.categoryId) : null;
                      const label = item.tx.note || (cat ? cat.name : 'Giao dịch trả sau');
                      return (
                        '<div class="schedule-entry-row">' +
                        '<span>' +
                        escapeHtml(label) +
                        ' <em>(Kỳ ' +
                        item.termIndex +
                        '/' +
                        item.inst +
                        ')</em></span>' +
                        '<strong>' +
                        escapeHtml(formatVnd(item.monthlyPayment)) +
                        '</strong>' +
                        '</div>'
                      );
                    })
                    .join('');

                  return (
                    '<div class="schedule-channel-group">' +
                    '<div class="schedule-ch-top">' +
                    '<div>' +
                    '<strong>' +
                    escapeHtml(g.channel.name) +
                    '</strong>' +
                    '<div class="section-sub">Cần trả: ' +
                    escapeHtml(formatVnd(g.scheduled)) +
                    ' · Đã trả: ' +
                    escapeHtml(formatVnd(g.paid)) +
                    '</div>' +
                    '</div>' +
                    '<button type="button" class="btn btn-sm btn-primary" data-pay-bill-channel="' +
                    escapeHtml(g.channel.id) +
                    '" data-pay-bill-month="' +
                    escapeHtml(m.ym) +
                    '" data-pay-bill-amount="' +
                    g.remaining +
                    '">' +
                    (g.remaining > 0 ? 'Trả kỳ này' : '+ Trả thêm') +
                    '</button>' +
                    '</div>' +
                    '<div class="schedule-entry-list">' +
                    itemsHtml +
                    '</div>' +
                    '</div>'
                  );
                })
                .join('') +
              '</div>';
          }
        }

        return (
          '<div class="schedule-month-card">' +
          '<button type="button" class="schedule-month-head" data-toggle-month="' +
          escapeHtml(m.ym) +
          '">' +
          '<div class="schedule-month-left">' +
          '<span class="schedule-month-label">' +
          escapeHtml(formatMonthVN(m.ym)) +
          '</span>' +
          '<span class="schedule-month-sub">' +
          escapeHtml(statusText) +
          '</span>' +
          '</div>' +
          '<div class="schedule-month-right">' +
          '<span class="schedule-amount">' +
          escapeHtml(formatVnd(m.remaining > 0 ? m.remaining : m.scheduled)) +
          '</span>' +
          '<span class="badge ' +
          (isDone ? 'badge-income' : m.overdue ? 'badge-expense' : m.remaining > 0 ? 'badge-bill' : '') +
          '">' +
          (isDone ? 'Đã trả' : m.overdue ? 'Quá hạn' : m.remaining > 0 ? 'Còn nợ' : '0 ₫') +
          '</span>' +
          '</div>' +
          '</button>' +
          bodyHtml +
          '</div>'
        );
      })
      .join('');
  }

  function renderInstallmentCalculator() {
    const amount = parseVndInput($('calcAmount').value);
    const channelId = $('calcChannel').value;
    const channel = getChannelById(channelId);
    const dateStr = $('calcDate').value || getTodayStr();
    const installments = Math.max(1, Math.min(60, parseInt($('calcInstallments').value, 10) || 1));
    const rate = parseRatePctInput($('calcRatePct').value) / 100;

    const resultEl = $('calcResult');
    if (amount <= 0) {
      resultEl.innerHTML = '<div class="empty-hint">Nhập số tiền mua để xem lịch góp và tiền lãi chi tiết.</div>';
      return;
    }

    const monthlyPayment = Math.round(amount / installments + amount * rate);
    const monthlyPrincipal = Math.round(amount / installments);
    const monthlyInterest = rate === 0 ? 0 : Math.round(amount * rate);
    const totalInterest = rate === 0 ? 0 : Math.round(amount * rate * installments);
    const totalPayment = amount + totalInterest;

    let billPeriodHtml = '';
    if (channel && channel.kind !== 'cash') {
      const sched = calcBillingSchedule(dateStr, amount, installments, rate, channel);
      const periodLabel =
        installments === 1
          ? formatMonthVN(sched.firstBillMonth)
          : formatMonthVN(sched.firstBillMonth) + ' → ' + formatMonthVN(sched.lastBillMonth);
      billPeriodHtml =
        '<div class="preview-row"><span>Kỳ sao kê (' +
        escapeHtml(channel.name) +
        ')</span><strong>' +
        escapeHtml(periodLabel) +
        '</strong></div>';
    }

    resultEl.innerHTML =
      '<div class="calc-result-hero"><span>Trả mỗi tháng</span><strong>' +
      escapeHtml(formatVnd(monthlyPayment)) +
      '</strong></div>' +
      '<div class="preview-row"><span>Gốc mỗi tháng</span><strong>' +
      escapeHtml(formatVnd(monthlyPrincipal)) +
      '</strong></div>' +
      '<div class="preview-row"><span>Lãi mỗi tháng (' +
      escapeHtml(formatRatePct(rate)) +
      '%)</span><strong>' +
      escapeHtml(formatVnd(monthlyInterest)) +
      '</strong></div>' +
      '<div class="preview-row"><span>Tổng phải trả (' +
      installments +
      ' kỳ)</span><strong>' +
      escapeHtml(formatVnd(totalPayment)) +
      '</strong></div>' +
      '<div class="preview-row"><span>Tổng tiền lãi</span><strong>' +
      escapeHtml(formatVnd(totalInterest)) +
      '</strong></div>' +
      billPeriodHtml;
  }

  function openBillPayModal(opts) {
    const editTx = opts && opts.editTx ? opts.editTx : null;
    const deferredChannels = getDeferredChannels();
    if (!deferredChannels.length) {
      showToast('Chưa có kênh trả sau để thanh toán.', 'error');
      return;
    }

    const members = getMembers();
    if (!members.length) {
      showToast('Vui lòng thêm ít nhất 1 thành viên trước khi ghi nhận trả nợ.', 'error');
      return;
    }

    const channelId = (editTx && editTx.channel) || (opts && opts.channelId) || deferredChannels[0].id;
    const billMonthRef = (editTx && editTx.billMonthRef) || (opts && opts.billMonthRef) || getCurrentMonthStr();
    const amount = editTx ? editTx.amount : Math.max(0, Number(opts && opts.suggestedAmount) || 0);
    const owner = (editTx && editTx.owner) || members[0].id;
    const date = (editTx && editTx.date) || getTodayStr();
    const note = (editTx && editTx.note) || '';

    const html =
      '<form id="billPayForm" class="stack-sm">' +
      '<p class="helper-text">Giao dịch Trả nợ sẽ trừ số dư tiền mặt của người trả và giảm dư nợ thẻ/SPay — KHÔNG tính trùng vào Tổng chi.</p>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="bpChannel">Kênh trả nợ</label>' +
      '<select id="bpChannel" class="input">' +
      deferredChannels
        .map(
          (c) =>
            '<option value="' +
            escapeHtml(c.id) +
            '"' +
            (c.id === channelId ? ' selected' : '') +
            '>' +
            escapeHtml(c.name) +
            '</option>'
        )
        .join('') +
      '</select>' +
      '</div>' +
      '<div class="grid-2 grid-2-mobile-stack">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="bpMonth">Kỳ sao kê</label>' +
      '<input type="month" id="bpMonth" class="input" value="' +
      escapeHtml(billMonthRef) +
      '" required>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="bpOwner">Người trả tiền</label>' +
      '<select id="bpOwner" class="input">' +
      members
        .map(
          (m) =>
            '<option value="' +
            escapeHtml(m.id) +
            '"' +
            (m.id === owner ? ' selected' : '') +
            '>' +
            escapeHtml(m.name) +
            '</option>'
        )
        .join('') +
      '</select>' +
      '</div>' +
      '</div>' +
      '<div class="grid-2 grid-2-mobile-stack">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="bpAmount">Số tiền trả (VND)</label>' +
      '<input type="text" id="bpAmount" class="input" inputmode="numeric" value="' +
      (amount > 0 ? escapeHtml(formatNumberDots(amount)) : '') +
      '" required>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="bpDate">Ngày trả</label>' +
      '<input type="date" id="bpDate" class="input" value="' +
      escapeHtml(date) +
      '" required>' +
      '</div>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="bpNote">Ghi chú</label>' +
      '<input type="text" id="bpNote" class="input" maxlength="300" value="' +
      escapeHtml(note) +
      '" placeholder="Ví dụ: Thanh toán sao kê">' +
      '</div>' +
      '<button type="submit" class="btn btn-primary btn-block">' +
      (editTx ? 'Cập nhật trả nợ' : 'Xác nhận trả nợ') +
      '</button>' +
      '</form>';

    openModal(editTx ? 'Sửa giao dịch trả nợ' : 'Ghi nhận trả nợ thẻ / SPay', html, (body) => {
      attachNumericFormatter(body.querySelector('#bpAmount'), false);

      body.querySelector('#billPayForm').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const amt = parseVndInput(body.querySelector('#bpAmount').value);
        if (amt <= 0) {
          showToast('Số tiền trả phải lớn hơn 0.', 'error');
          return;
        }

        const dateVal = body.querySelector('#bpDate').value || getTodayStr();
        const ownerVal = body.querySelector('#bpOwner').value;
        const channelVal = body.querySelector('#bpChannel').value;
        const billMonthVal = body.querySelector('#bpMonth').value;
        const noteVal = body.querySelector('#bpNote').value.trim();

        const optimisticId = editTx ? editTx.id : makeTempId('tx');
        const optimisticTx = {
          id: optimisticId,
          type: 'bill_pay',
          date: dateVal,
          amount: amt,
          owner: ownerVal,
          toOwner: '',
          categoryId: '',
          methodId: '',
          channel: channelVal,
          installments: 1,
          monthlyRate: 0,
          firstBillMonth: '',
          lastBillMonth: '',
          monthlyPayment: 0,
          note: noteVal,
          billMonthRef: billMonthVal,
          createdAt: editTx ? editTx.createdAt : getNowStr()
        };

        if (editTx) {
          const idx = state.data.transactions.findIndex((t) => t.id === optimisticId);
          if (idx !== -1) state.data.transactions[idx] = optimisticTx;
        } else {
          state.data.transactions.push(optimisticTx);
        }

        saveCachedData();
        closeModal();
        renderOverview();
        renderDeferred();
        showToast(editTx ? 'Đã cập nhật khoản trả nợ.' : 'Đã ghi nhận trả nợ.', 'success');

        if (!editTx) {
          enqueueAddTx(optimisticTx);
          return;
        }
        enqueueBackgroundWrite(
          async () => {
            const res = await apiCall('updateTransaction', {
              id: resolveServerId(editTx.id),
              type: 'bill_pay',
              date: dateVal,
              amount: amt,
              owner: resolveServerId(ownerVal),
              channel: resolveServerId(channelVal),
              billMonthRef: billMonthVal,
              note: noteVal,
              createdAt: editTx.createdAt
            });
            const saved = res && res.transaction;
            if (saved && !deletedTxIds.has(optimisticId)) upsertTx(saved, optimisticId);
          },
          () => {
            restoreListItem('transactions', [editTx], optimisticId);
          }
        );
      });
    });
  }

  // ==================== APP COLOR & DASHBOARD ENGINE ====================
  let appColorPickerCtrl = null;

  function getSavedAppColor() {
    const h = (localStorage.getItem(STORAGE_KEYS.APP_COLOR) || '#1e3a5f').trim();
    return isValidHexColor(h) ? h.toLowerCase() : '#1e3a5f';
  }

  function getSavedDarkMode() {
    return localStorage.getItem(STORAGE_KEYS.DARK_MODE) === 'true';
  }

  function applyAppAppearance(hex, isDark, persist) {
    const primary = isValidHexColor(hex) ? hex.toLowerCase() : getSavedAppColor();
    const darkFlag = typeof isDark === 'boolean' ? isDark : getSavedDarkMode();
    const darkShade = shadeHex(primary, 0.24);
    const deeper = shadeHex(primary, 0.65);
    const root = document.documentElement;

    if (darkFlag) {
      root.setAttribute('data-dark', 'true');
      root.style.removeProperty('--bg');
      root.style.removeProperty('--surface-subtle');
      root.style.removeProperty('--border');
      root.style.removeProperty('--border-strong');
      root.style.setProperty('--primary', primary);
      root.style.setProperty('--primary-dark', readableOnDark(primary));
      root.style.setProperty('--primary-text', readableOnDark(primary));
      root.style.setProperty('--primary-soft', hexToRgba(primary, 0.24));
      root.style.setProperty('--focus-ring', hexToRgba(primary, 0.28));
      root.style.setProperty('--hero-grad', 'linear-gradient(135deg, ' + primary + ' 0%, #1e293b 100%)');
      root.style.setProperty(
        '--lock-grad',
        'linear-gradient(160deg, #0f172a 0%, ' + darkShade + ' 55%, #020617 100%)'
      );
      root.style.setProperty('--accent-box-bg', hexToRgba(primary, 0.14));
      root.style.setProperty('--accent-box-border', hexToRgba(primary, 0.36));
    } else {
      root.removeAttribute('data-dark');
      root.style.setProperty('--bg', tintHex(primary, 0.94));
      root.style.setProperty('--surface-subtle', tintHex(primary, 0.97));
      root.style.setProperty('--border', tintHex(primary, 0.82));
      root.style.setProperty('--border-strong', tintHex(primary, 0.68));
      root.style.setProperty('--primary', primary);
      root.style.setProperty('--primary-dark', darkShade);
      root.style.setProperty('--primary-text', primary);
      root.style.setProperty('--primary-soft', hexToRgba(primary, 0.16));
      root.style.setProperty('--focus-ring', hexToRgba(primary, 0.2));
      root.style.setProperty('--hero-grad', 'linear-gradient(135deg, ' + primary + ' 0%, ' + darkShade + ' 100%)');
      root.style.setProperty(
        '--lock-grad',
        'linear-gradient(160deg, ' + primary + ' 0%, ' + darkShade + ' 52%, ' + deeper + ' 100%)'
      );
      root.style.setProperty('--accent-box-bg', tintHex(primary, 0.92));
      root.style.setProperty('--accent-box-border', tintHex(primary, 0.72));
    }

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', darkFlag ? '#0b1220' : primary);

    if (persist) {
      localStorage.setItem(STORAGE_KEYS.APP_COLOR, primary);
      localStorage.setItem(STORAGE_KEYS.DARK_MODE, darkFlag ? 'true' : 'false');
    }

    const previewDot = $('appColorPreviewDot');
    if (previewDot) previewDot.style.background = primary;
    const iconMoon = $('iconMoon');
    const iconSun = $('iconSun');
    if (iconMoon && iconSun) {
      iconMoon.classList.toggle('hidden', darkFlag);
      iconSun.classList.toggle('hidden', !darkFlag);
    }
  }

  function renderAppColorPicker() {
    const container = $('appCustomColorPicker');
    if (!container) return;
    const savedHex = getSavedAppColor();
    const previewDot = $('appColorPreviewDot');
    if (previewDot) previewDot.style.background = savedHex;

    if (!container.classList.contains('hidden')) {
      if (!appColorPickerCtrl) {
        appColorPickerCtrl = mountGradientColorPicker(container, {
          initialHex: savedHex,
          onChange: (hex) => {
            applyAppAppearance(hex, getSavedDarkMode(), true);
          },
          onCommit: (hex) => {
            pushRecentColor(hex);
          }
        });
      } else {
        appColorPickerCtrl.setHex(savedHex);
        appColorPickerCtrl.refreshRecents();
      }
    }
  }

  // ==================== OVERVIEW DASHBOARD GALLERY & REORDER ====================
  function getDashboardOrder() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.DASHBOARD_ORDER);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      const validIds = new Set(DASHBOARD_WIDGETS.map((w) => w.id));
      const out = [];
      for (const id of arr) {
        if (validIds.has(id) && !out.includes(id)) out.push(id);
      }
      return out;
    } catch (_) {
      return [];
    }
  }

  function saveDashboardOrder(orderArr) {
    const validIds = new Set(DASHBOARD_WIDGETS.map((w) => w.id));
    const clean = [];
    for (const id of orderArr) {
      if (validIds.has(id) && !clean.includes(id)) clean.push(id);
    }
    localStorage.setItem(STORAGE_KEYS.DASHBOARD_ORDER, JSON.stringify(clean));
    if (clean.length === 0) {
      state.overview.reordering = false;
    }
    applyDashboardLayout();
  }

  function applyDashboardLayout() {
    const container = $('ovDashboardsContainer');
    if (!container) return;
    const order = getDashboardOrder();
    const activeSet = new Set(order);

    const cardById = {};
    container.querySelectorAll('.dash-widget-card[data-dashboard-id]').forEach((card) => {
      cardById[card.dataset.dashboardId] = card;
    });

    // Reorder active cards in exact user-chosen order
    order.forEach((id, idx) => {
      const card = cardById[id];
      if (!card) return;
      card.classList.remove('hidden');
      card.setAttribute('draggable', state.overview.reordering ? 'true' : 'false');
      container.appendChild(card);

      const upBtn = card.querySelector('[data-move-dash="up"]');
      const downBtn = card.querySelector('[data-move-dash="down"]');
      if (upBtn) upBtn.disabled = idx === 0;
      if (downBtn) downBtn.disabled = idx === order.length - 1;
    });

    // Hide inactive cards
    for (const id of Object.keys(cardById)) {
      if (!activeSet.has(id)) {
        cardById[id].classList.add('hidden');
        cardById[id].setAttribute('draggable', 'false');
      }
    }

    container.classList.toggle('hidden', order.length === 0);
    container.classList.toggle('reordering', state.overview.reordering && order.length > 0);

    const reorderBtn = $('btnToggleReorderDash');
    if (reorderBtn) {
      reorderBtn.classList.toggle('hidden', order.length === 0);
      reorderBtn.classList.toggle('active', state.overview.reordering && order.length > 0);
    }

    const banner = $('ovReorderBanner');
    if (banner) {
      banner.classList.toggle('hidden', !(state.overview.reordering && order.length > 0));
    }
  }

  function moveDashboard(dashId, direction) {
    const order = getDashboardOrder();
    const idx = order.indexOf(dashId);
    if (idx === -1) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= order.length) return;
    const copy = order.slice();
    const [moved] = copy.splice(idx, 1);
    copy.splice(targetIdx, 0, moved);
    saveDashboardOrder(copy);
  }

  function openDashboardGalleryModal() {
    const renderGalleryBody = (body) => {
      const order = getDashboardOrder();
      const activeSet = new Set(order);

      const tilesHtml = DASHBOARD_WIDGETS.map((w) => {
        const isAdded = activeSet.has(w.id);
        return (
          '<button type="button" class="dash-gallery-item' +
          (isAdded ? ' added' : '') +
          '" data-gallery-dash="' +
          escapeHtml(w.id) +
          '">' +
          '<div class="dash-gallery-preview">' +
          w.previewSvg +
          '</div>' +
          '<div class="dash-gallery-meta">' +
          '<span class="dash-gallery-title">' +
          escapeHtml(w.title) +
          '</span>' +
          '<span class="dash-gallery-desc">' +
          escapeHtml(w.desc) +
          '</span>' +
          '</div>' +
          '<span class="dash-gallery-pill">' +
          (isAdded ? '✓ Đang hiện' : '+ Thêm') +
          '</span>' +
          '</button>'
        );
      }).join('');

      body.innerHTML =
        '<div class="dash-gallery-top">' +
        '<span class="helper-text">Chạm biểu đồ mẫu để thêm hoặc gỡ khỏi trang Tổng quan.</span>' +
        '</div>' +
        '<div class="btn-row" style="margin-bottom:10px">' +
        '<button type="button" class="btn btn-sm btn-secondary" id="btnGalleryAddAll">Thêm tất cả</button>' +
        '<button type="button" class="btn btn-sm btn-secondary" id="btnGalleryClearAll">Ẩn hết</button>' +
        '</div>' +
        '<div class="dash-gallery-grid">' +
        tilesHtml +
        '</div>';
    };

    openModal('Thêm biểu đồ mẫu', '<div id="dashGalleryRoot"></div>', (body) => {
      const root = body.querySelector('#dashGalleryRoot');
      renderGalleryBody(root);

      root.addEventListener('click', (ev) => {
        if (ev.target.closest('#btnGalleryAddAll')) {
          saveDashboardOrder(DASHBOARD_WIDGETS.map((w) => w.id));
          renderOverview();
          renderGalleryBody(root);
          showToast('Đã thêm toàn bộ ' + DASHBOARD_WIDGETS.length + ' biểu đồ vào Tổng quan.', 'success');
          return;
        }
        if (ev.target.closest('#btnGalleryClearAll')) {
          saveDashboardOrder([]);
          renderOverview();
          renderGalleryBody(root);
          showToast('Đã ẩn toàn bộ biểu đồ.', 'success');
          return;
        }
        const tile = ev.target.closest('[data-gallery-dash]');
        if (!tile) return;
        const id = tile.dataset.galleryDash;
        const order = getDashboardOrder();
        if (order.includes(id)) {
          saveDashboardOrder(order.filter((x) => x !== id));
        } else {
          saveDashboardOrder([...order, id]);
        }
        renderOverview();
        renderGalleryBody(root);
      });
    });
  }

  // ==================== TAB 4: SETTINGS (CÀI ĐẶT) ====================
  function renderSettings() {
    renderAppColorPicker();
    const plan = getBudgetPlan();
    if ($('cfgFixedIncome')) {
      $('cfgFixedIncome').value = plan.fixedMonthlyIncome > 0 ? formatNumberDots(plan.fixedMonthlyIncome) : '';
    }
    if ($('cfgFixedExpense')) {
      $('cfgFixedExpense').value = plan.fixedMonthlyExpense > 0 ? formatNumberDots(plan.fixedMonthlyExpense) : '';
    }
    if ($('cfgWarnPct')) {
      $('cfgWarnPct').value = String(plan.budgetWarnPct);
    }

    const isFb = state.backendMode === 'firebase';
    $('settingsSheetsCard').classList.toggle('hidden', isFb);
    $('settingsFirebaseCard').classList.toggle('hidden', !isFb);

    if (isFb && fbAdapter) {
      const info = fbAdapter.getActiveSessionInfo();
      $('fbAccountEmail').textContent = info.email || info.displayName || 'Đã đăng nhập Google';
      const hasInvite = Boolean(info.inviteCode);
      $('fbInviteCode').textContent = hasInvite ? info.inviteCode : 'Đã khóa chia sẻ';
      $('btnFbShareBook').classList.toggle('hidden', !hasInvite);
      $('btnFbRegenInvite').classList.toggle('hidden', !info.isOwner);
      $('btnFbRegenInvite').textContent = hasInvite ? 'Đổi mã' : 'Tạo mã mời';
      if ($('btnFbDisableInvite')) {
        $('btnFbDisableInvite').classList.toggle('hidden', !info.isOwner || !hasInvite);
      }
    } else {
      const conn = getConnectionConfig();
      $('cfgApiUrl').value = conn.url;
      $('cfgApiPin').value = conn.pin;
      setSecretMasked($('cfgApiUrl'), $('btnToggleUrlMask'), true);
      setSecretMasked($('cfgApiPin'), $('btnTogglePinMask'), true);
    }

    renderSettingsMembers();
    renderSettingsCategories();
    renderSettingsChannels();
  }

  function renderSettingsMembers() {
    const container = $('settingsMemberList');
    const members = getMembers();

    if (!members.length) {
      container.innerHTML =
        '<div class="empty-hint">Chưa có thành viên nào. Bấm "+ Thêm người" để thêm thành viên và đặt tên.</div>';
      return;
    }

    container.innerHTML = members
      .map((m, idx) => {
        return (
          '<div class="manage-row">' +
          '<div class="manage-info">' +
          '<div class="manage-title"><span class="badge" style="' +
          memberTagStyle(m, idx) +
          '">' +
          escapeHtml(m.name) +
          '</span></div>' +
          '<div class="manage-sub">Số dư đầu kỳ: ' +
          escapeHtml(formatVnd(m.initBalance || 0)) +
          '</div>' +
          '</div>' +
          '<div class="manage-actions">' +
          '<button type="button" class="tx-act-btn" data-edit-member="' +
          escapeHtml(m.id) +
          '">Sửa</button>' +
          '<button type="button" class="tx-act-btn danger" data-del-member="' +
          escapeHtml(m.id) +
          '">Xóa</button>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function openMemberModal(existingMember) {
    const nextIdx = getMembers().length;
    const defaultColor = MEMBER_COLOR_PRESETS[nextIdx % MEMBER_COLOR_PRESETS.length];
    const m = existingMember || { id: '', name: '', initBalance: 0, color: defaultColor };
    let selectedColor = isValidHexColor(m.color) ? m.color.toLowerCase() : defaultColor;

    const html =
      '<form id="memberForm" class="stack-sm">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mMemName">Tên thành viên</label>' +
      '<input type="text" id="mMemName" class="input" maxlength="60" value="' +
      escapeHtml(m.name) +
      '" placeholder="Nhập tên thành viên" required>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mMemInit">Số dư tiền mặt / CK đầu kỳ (VND)</label>' +
      '<input type="text" id="mMemInit" class="input" inputmode="numeric" value="' +
      escapeHtml(formatNumberDots(m.initBalance || 0)) +
      '" placeholder="0">' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm">Bảng màu đại diện (kéo tự do hoặc chạm nhanh)</label>' +
      '<div id="mMemGradientPicker"></div>' +
      '</div>' +
      '<button type="submit" class="btn btn-primary btn-block">Lưu thành viên</button>' +
      '</form>';

    openModal(m.id ? 'Sửa thành viên' : 'Thêm thành viên mới', html, (body) => {
      attachNumericFormatter(body.querySelector('#mMemInit'), true);
      mountGradientColorPicker(body.querySelector('#mMemGradientPicker'), {
        initialHex: selectedColor,
        onChange: (hex) => {
          selectedColor = hex;
        }
      });

      body.querySelector('#memberForm').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const name = body.querySelector('#mMemName').value.trim();
        if (!name) return;
        const initBalance = parseSignedVndInput(body.querySelector('#mMemInit').value);

        const isNew = !m.id;
        const snapshot = (state.data.members || []).slice();
        const optimisticId = isNew ? makeTempId('mem') : m.id;
        const optimisticMem = { id: optimisticId, name, initBalance, active: true, color: selectedColor };

        if (!Array.isArray(state.data.members)) state.data.members = [];
        const idx = state.data.members.findIndex((item) => item.id === optimisticId);
        if (idx !== -1) state.data.members[idx] = optimisticMem;
        else state.data.members.push(optimisticMem);

        if (isNew && state.activeTab === 'entry' && !state.entry.owner) {
          state.entry.owner = optimisticId;
        }
        pushRecentColor(selectedColor);
        ensureValidEntrySelections();
        saveCachedData();
        closeModal();
        renderAll();
        showToast(isNew ? 'Đã thêm thành viên mới.' : 'Đã cập nhật thành viên.', 'success');

        enqueueBackgroundWrite(
          async () => {
            const res = await apiCall('saveMember', {
              id: isNew ? undefined : resolveServerId(m.id),
              name,
              initBalance,
              active: true,
              color: selectedColor
            });
            const saved = res && res.member;
            if (!saved || !saved.id) {
              throw new Error('Apps Script chưa được cập nhật bản Code.gs mới (thiếu sheet Members).');
            }
            if (!saved.color && isValidHexColor(selectedColor)) saved.color = selectedColor;
            if (isNew) tempIdToRealId[optimisticId] = saved.id;
            const i = state.data.members.findIndex((item) => item.id === optimisticId || item.id === saved.id);
            if (i !== -1) state.data.members[i] = saved;
            if (state.entry.owner === optimisticId) state.entry.owner = saved.id;
            if (state.entry.transferFrom === optimisticId) state.entry.transferFrom = saved.id;
            if (state.entry.transferTo === optimisticId) state.entry.transferTo = saved.id;
            renderAll();
          },
          () => {
            restoreListItem('members', snapshot, optimisticId);
            ensureValidEntrySelections();
          }
        );
      });
    });
  }

  function renderSettingsCategories() {
    const container = $('settingsCategoryList');
    const expenseCats = state.data.categories.filter((c) => c.type === 'expense');
    const incomeCats = state.data.categories.filter((c) => c.type === 'income');

    $('countCatExpense').textContent = String(expenseCats.length);
    $('countCatIncome').textContent = String(incomeCats.length);

    const activeType = state.settings.catType === 'income' ? 'income' : 'expense';
    const isIncome = activeType === 'income';
    $('btnAddCategory').textContent = isIncome ? '+ Thêm mục Thu' : '+ Thêm mục Chi';

    document.querySelectorAll('#settingsCatTypeTabs [data-settings-cat-type]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.settingsCatType === activeType);
    });

    const list = isIncome ? incomeCats : expenseCats;
    if (!list.length) {
      container.innerHTML =
        '<div class="empty-hint">Chưa có danh mục ' +
        (isIncome ? 'Thu' : 'Chi') +
        ' nào. Bấm "' +
        (isIncome ? '+ Thêm mục Thu' : '+ Thêm mục Chi') +
        '" để tạo.</div>';
      return;
    }

    container.innerHTML = list
      .map((cat, idx) => {
        const statusTag = cat.active === false ? ' <span class="badge">Đã ẩn</span>' : '';
        const hex = getCategoryColor(cat, idx);
        return (
          '<div class="manage-row">' +
          '<div class="manage-info">' +
          '<div class="manage-title"><span class="cat-color-dot" style="background:' +
          hex +
          '"></span>' +
          escapeHtml(cat.name) +
          statusTag +
          '</div>' +
          '</div>' +
          '<div class="manage-actions">' +
          '<button type="button" class="tx-act-btn" data-edit-cat="' +
          escapeHtml(cat.id) +
          '">Sửa</button>' +
          '<button type="button" class="tx-act-btn danger" data-del-cat="' +
          escapeHtml(cat.id) +
          '">Xóa</button>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function renderSettingsChannels() {
    const container = $('settingsChannelList');
    const cashCount = state.data.channels.filter((c) => c.kind === 'cash').length;

    container.innerHTML = state.data.channels
      .map((ch) => {
        const isCash = ch.kind === 'cash';
        const pm = getPrimaryMethodForChannel(ch.id);
        const defaultInst = pm ? Math.max(1, Number(pm.installments) || 1) : 1;
        const rateSummary =
          pm && pm.rateMode === 'zero'
            ? '0% lãi'
            : pm && pm.rateMode === 'custom'
              ? 'Lãi ' + formatRatePct(pm.customRate) + '%'
              : '1T ' + formatRatePct(ch.defaultRate1m) + '% · Nhiều kỳ ' + formatRatePct(ch.defaultRateMulti) + '%';

        const sub = isCash
          ? 'Trả trước (dùng ngay)'
          : 'Trả sau · Hạn mức ' +
            formatVnd(ch.creditLimit) +
            ' · Chốt ' +
            ch.cutoffDay +
            ' (+' +
            ch.dueMonthOffset +
            'T) · ' +
            defaultInst +
            'T (' +
            rateSummary +
            ')';

        const canDelete = !isCash || cashCount > 1;

        return (
          '<div class="manage-row">' +
          '<div class="manage-info">' +
          '<div class="manage-title">' +
          escapeHtml(ch.name) +
          '</div>' +
          '<div class="manage-sub">' +
          escapeHtml(sub) +
          '</div>' +
          '</div>' +
          '<div class="manage-actions">' +
          '<button type="button" class="tx-act-btn" data-edit-ch="' +
          escapeHtml(ch.id) +
          '">Sửa</button>' +
          (canDelete
            ? '<button type="button" class="tx-act-btn danger" data-del-ch="' +
              escapeHtml(ch.id) +
              '">Xóa</button>'
            : '') +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  // ==================== CRUD MODALS FOR SETTING ====================
  function openCategoryModal(existingCat, presetType) {
    const defaultType = presetType || 'expense';
    const defaultColor = defaultType === 'income' ? '#059669' : '#dc2626';
    const cat = existingCat || { id: '', name: '', type: defaultType, active: true, color: defaultColor };
    let selectedColor = isValidHexColor(cat.color) ? cat.color.toLowerCase() : defaultColor;

    const html =
      '<form id="catForm" class="stack-sm">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mCatName">Tên danh mục</label>' +
      '<input type="text" id="mCatName" class="input" maxlength="80" value="' +
      escapeHtml(cat.name) +
      '" placeholder="Nhập tên danh mục" required>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mCatType">Loại</label>' +
      '<select id="mCatType" class="input">' +
      '<option value="expense"' +
      (cat.type === 'expense' ? ' selected' : '') +
      '>Chi (expense)</option>' +
      '<option value="income"' +
      (cat.type === 'income' ? ' selected' : '') +
      '>Thu (income)</option>' +
      '</select>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm">Bảng màu danh mục (kéo tự do hoặc chạm nhanh)</label>' +
      '<div id="mCatGradientPicker"></div>' +
      '</div>' +
      '<label class="switch-label">' +
      '<input type="checkbox" id="mCatActive"' +
      (cat.active !== false ? ' checked' : '') +
      '>' +
      '<span>Hiển thị khi nhập giao dịch</span>' +
      '</label>' +
      '<button type="submit" class="btn btn-primary btn-block">Lưu danh mục</button>' +
      '</form>';

    openModal(cat.id ? 'Sửa danh mục' : 'Thêm danh mục', html, (body) => {
      mountGradientColorPicker(body.querySelector('#mCatGradientPicker'), {
        initialHex: selectedColor,
        onChange: (hex) => {
          selectedColor = hex;
        }
      });

      body.querySelector('#catForm').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const name = body.querySelector('#mCatName').value.trim();
        if (!name) return;
        const typeVal = body.querySelector('#mCatType').value;
        const activeVal = body.querySelector('#mCatActive').checked;

        const isNew = !cat.id;
        const snapshot = state.data.categories.slice();
        const optimisticId = isNew ? makeTempId('cat') : cat.id;
        const optimisticCat = { id: optimisticId, name, type: typeVal, active: activeVal, color: selectedColor };

        const idx = state.data.categories.findIndex((c) => c.id === optimisticId);
        if (idx !== -1) state.data.categories[idx] = optimisticCat;
        else state.data.categories.push(optimisticCat);

        if (isNew && state.activeTab === 'entry' && typeVal === state.entry.type) {
          state.entry.categoryId = optimisticId;
        }
        pushRecentColor(selectedColor);
        saveCachedData();
        closeModal();
        renderAll();
        showToast('Đã lưu danh mục.', 'success');

        enqueueBackgroundWrite(
          async () => {
            const res = await apiCall('saveCategory', {
              id: isNew ? undefined : resolveServerId(cat.id),
              name,
              type: typeVal,
              active: activeVal,
              color: selectedColor
            });
            const saved = res.category;
            if (!saved.color && isValidHexColor(selectedColor)) saved.color = selectedColor;
            if (isNew && saved.id) tempIdToRealId[optimisticId] = saved.id;
            const i = state.data.categories.findIndex((c) => c.id === optimisticId || c.id === saved.id);
            if (i !== -1) state.data.categories[i] = saved;
            if (state.entry.categoryId === optimisticId) state.entry.categoryId = saved.id;
            renderAll();
          },
          () => {
            restoreListItem('categories', snapshot, optimisticId);
          }
        );
      });
    });
  }

  function openChannelModal(existingCh) {
    const ch = existingCh || {
      id: '',
      name: '',
      kind: 'credit_card',
      owner: 'shared',
      creditLimit: 20000000,
      cutoffDay: 20,
      dueMonthOffset: 1,
      defaultRate1m: 0,
      defaultRateMulti: 0
    };
    const linkedPm = existingCh ? getPrimaryMethodForChannel(existingCh.id) : null;
    const defaultInst = linkedPm ? Math.max(1, Number(linkedPm.installments) || 1) : 1;
    const defaultRateMode = linkedPm ? linkedPm.rateMode || 'default' : 'default';
    const defaultCustomRate = linkedPm ? Number(linkedPm.customRate) || 0 : 0;

    const html =
      '<form id="chForm" class="stack-sm">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mChName">Tên phương thức</label>' +
      '<input type="text" id="mChName" class="input" maxlength="80" value="' +
      escapeHtml(ch.name) +
      '" placeholder="Nhập tên ví, thẻ hoặc tài khoản" required>' +
      '</div>' +
      '<div class="grid-2">' +
      '<div class="field">' +
      '<label class="field-label-sm label-with-tip" for="mChKind"><span>Loại</span><button type="button" class="info-tip-btn" data-info-tip="pay_kind" aria-label="Giải thích loại thanh toán">!</button></label>' +
      '<select id="mChKind" class="input">' +
      '<option value="cash"' +
      (ch.kind === 'cash' ? ' selected' : '') +
      '>Trả trước (dùng ngay)</option>' +
      '<option value="credit_card"' +
      (ch.kind !== 'cash' ? ' selected' : '') +
      '>Dùng trước, trả sau</option>' +
      '</select>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mChOwner">Chủ sở hữu</label>' +
      '<select id="mChOwner" class="input">' +
      '<option value="shared"' +
      (ch.owner === 'shared' ? ' selected' : '') +
      '>Chung</option>' +
      getMembers()
        .map(
          (m) =>
            '<option value="' +
            escapeHtml(m.id) +
            '"' +
            (ch.owner === m.id ? ' selected' : '') +
            '>' +
            escapeHtml(m.name) +
            '</option>'
        )
        .join('') +
      '</select>' +
      '</div>' +
      '</div>' +
      '<div id="mChDeferredFields" class="stack-sm' +
      (ch.kind === 'cash' ? ' hidden' : '') +
      '">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mChLimit">Hạn mức (VND)</label>' +
      '<input type="text" id="mChLimit" class="input" inputmode="numeric" value="' +
      escapeHtml(formatNumberDots(ch.creditLimit || 0)) +
      '">' +
      '</div>' +
      '<div class="grid-2">' +
      '<div class="field">' +
      '<label class="field-label-sm label-with-tip" for="mChCutoff"><span>Ngày chốt</span><button type="button" class="info-tip-btn" data-info-tip="cutoff_day" aria-label="Giải thích ngày chốt">!</button></label>' +
      '<input type="number" id="mChCutoff" class="input" inputmode="numeric" min="1" max="31" value="' +
      (ch.cutoffDay || 20) +
      '">' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm label-with-tip" for="mChOffset"><span>Cộng tháng</span><button type="button" class="info-tip-btn" data-info-tip="due_offset" aria-label="Giải thích cộng tháng">!</button></label>' +
      '<input type="number" id="mChOffset" class="input" inputmode="numeric" min="0" max="3" value="' +
      (ch.kind === 'cash' ? 1 : Number(ch.dueMonthOffset) || 0) +
      '">' +
      '</div>' +
      '</div>' +
      '<div class="grid-2">' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mChDefInst">Số kỳ mặc định</label>' +
      '<input type="number" id="mChDefInst" class="input" inputmode="numeric" min="1" max="60" value="' +
      defaultInst +
      '">' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mChRateMode">Chế độ lãi</label>' +
      '<select id="mChRateMode" class="input">' +
      '<option value="default"' +
      (defaultRateMode === 'default' ? ' selected' : '') +
      '>Theo bảng lãi dưới</option>' +
      '<option value="zero"' +
      (defaultRateMode === 'zero' ? ' selected' : '') +
      '>Luôn 0% lãi</option>' +
      '<option value="custom"' +
      (defaultRateMode === 'custom' ? ' selected' : '') +
      '>Cố định %</option>' +
      '</select>' +
      '</div>' +
      '</div>' +
      '<div class="field' +
      (defaultRateMode !== 'custom' ? ' hidden' : '') +
      '" id="mChCustomRateWrap">' +
      '<label class="field-label-sm label-with-tip" for="mChCustomRate"><span>Lãi cố định (%/tháng)</span><button type="button" class="info-tip-btn" data-info-tip="monthly_rate" aria-label="Giải thích lãi suất">!</button></label>' +
      '<input type="text" id="mChCustomRate" class="input" inputmode="decimal" value="' +
      escapeHtml(formatRatePct(defaultCustomRate)) +
      '">' +
      '</div>' +
      '<div class="grid-2">' +
      '<div class="field">' +
      '<label class="field-label-sm label-with-tip" for="mChRate1"><span>Lãi 1 kỳ (%)</span><button type="button" class="info-tip-btn" data-info-tip="monthly_rate" aria-label="Giải thích lãi suất">!</button></label>' +
      '<input type="text" id="mChRate1" class="input" inputmode="decimal" value="' +
      escapeHtml(formatRatePct(ch.defaultRate1m || 0)) +
      '">' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="mChRateMulti">Lãi nhiều kỳ (%)</label>' +
      '<input type="text" id="mChRateMulti" class="input" inputmode="decimal" value="' +
      escapeHtml(formatRatePct(ch.defaultRateMulti || 0)) +
      '">' +
      '</div>' +
      '</div>' +
      '</div>' +
      '<button type="submit" class="btn btn-primary btn-block">Lưu phương thức</button>' +
      '</form>';

    openModal(ch.id ? 'Sửa phương thức thanh toán' : 'Thêm phương thức thanh toán', html, (body) => {
      const kindEl = body.querySelector('#mChKind');
      const defFields = body.querySelector('#mChDeferredFields');
      const modeEl = body.querySelector('#mChRateMode');
      const customWrap = body.querySelector('#mChCustomRateWrap');
      attachNumericFormatter(body.querySelector('#mChLimit'), false);

      kindEl.addEventListener('change', () => {
        defFields.classList.toggle('hidden', kindEl.value === 'cash');
      });
      modeEl.addEventListener('change', () => {
        customWrap.classList.toggle('hidden', modeEl.value !== 'custom');
      });

      body.querySelector('#chForm').addEventListener('submit', (ev) => {
        ev.preventDefault();
        const name = body.querySelector('#mChName').value.trim();
        if (!name) return;
        // The form only offers prepaid / pay-later, so keep SPayLater as SPayLater
        const kind = kindEl.value !== 'cash' && ch.kind === 'spaylater' ? 'spaylater' : kindEl.value;
        const isCash = kind === 'cash';
        if (isCash && ch.id && ch.kind !== 'cash' && computeChannelUnpaidDebt(ch.id) > 0) {
          showToast('Phương thức này còn nợ chưa trả, chưa thể đổi sang Trả trước.', 'error');
          return;
        }
        const ownerVal = body.querySelector('#mChOwner').value;
        const creditLimit = isCash ? 0 : parseVndInput(body.querySelector('#mChLimit').value);
        const cutoffDay = isCash ? 0 : parseInt(body.querySelector('#mChCutoff').value, 10) || 1;
        const dueMonthOffset = isCash ? 0 : parseInt(body.querySelector('#mChOffset').value, 10) || 0;
        const defaultRate1m = isCash ? 0 : parseRatePctInput(body.querySelector('#mChRate1').value) / 100;
        const defaultRateMulti = isCash ? 0 : parseRatePctInput(body.querySelector('#mChRateMulti').value) / 100;
        const pmInst = isCash ? 1 : Math.max(1, Math.min(60, parseInt(body.querySelector('#mChDefInst').value, 10) || 1));
        const pmRateMode = isCash ? 'zero' : modeEl.value;
        const pmCustomRate =
          pmRateMode === 'custom' ? parseRatePctInput(body.querySelector('#mChCustomRate').value) / 100 : 0;

        const isNew = !ch.id;
        const snapChannels = state.data.channels.slice();
        const snapMethods = state.data.paymentMethods.slice();
        const optimisticId = isNew ? makeTempId('ch') : ch.id;
        const optimisticCh = {
          id: optimisticId,
          name,
          kind,
          owner: ownerVal,
          creditLimit,
          cutoffDay,
          dueMonthOffset,
          defaultRate1m,
          defaultRateMulti
        };

        const idx = state.data.channels.findIndex((c) => c.id === optimisticId);
        if (idx !== -1) state.data.channels[idx] = optimisticCh;
        else state.data.channels.push(optimisticCh);

        // Keep 1-to-1 primary PaymentMethod in sync automatically
        const existingPm = !isNew ? getPrimaryMethodForChannel(optimisticId) : null;
        const optimisticPmId = existingPm ? existingPm.id : makeTempId('pm');
        const optimisticPm = {
          id: optimisticPmId,
          label: name.slice(0, 60),
          channelId: optimisticId,
          installments: pmInst,
          rateMode: pmRateMode,
          customRate: pmCustomRate
        };
        const pmIdx = state.data.paymentMethods.findIndex((m) => m.id === optimisticPmId);
        if (pmIdx !== -1) state.data.paymentMethods[pmIdx] = optimisticPm;
        else state.data.paymentMethods.push(optimisticPm);

        saveCachedData();
        closeModal();
        renderAll();
        showToast(isNew ? 'Đã thêm phương thức thanh toán.' : 'Đã cập nhật phương thức thanh toán.', 'success');

        enqueueBackgroundWrite(
          async () => {
            const res = await apiCall('saveChannel', {
              id: isNew ? undefined : resolveServerId(ch.id),
              name,
              kind,
              owner: ownerVal === 'shared' ? 'shared' : resolveServerId(ownerVal),
              creditLimit,
              cutoffDay,
              dueMonthOffset,
              defaultRate1m,
              defaultRateMulti
            });
            const saved = res.channel;
            if (isNew && saved.id) tempIdToRealId[optimisticId] = saved.id;
            const ci = state.data.channels.findIndex((c) => c.id === optimisticId || c.id === saved.id);
            if (ci !== -1) state.data.channels[ci] = saved;

            // Sync the linked PaymentMethod on server (update auto-created one or existing one)
            const targetPmServerId =
              res.createdMethod && res.createdMethod.id
                ? res.createdMethod.id
                : existingPm && !String(existingPm.id).startsWith('pm_auto_')
                  ? resolveServerId(existingPm.id)
                  : undefined;

            const pmRes = await apiCall('savePaymentMethod', {
              id: targetPmServerId,
              label: saved.name.slice(0, 60),
              channelId: saved.id,
              installments: pmInst,
              rateMode: pmRateMode,
              customRate: pmCustomRate
            });
            const realPm = pmRes && pmRes.paymentMethod ? pmRes.paymentMethod : res.createdMethod;
            if (realPm && realPm.id) {
              tempIdToRealId[optimisticPmId] = realPm.id;
              const pi = state.data.paymentMethods.findIndex((m) => m.id === optimisticPmId || m.id === realPm.id);
              if (pi !== -1) state.data.paymentMethods[pi] = realPm;
              if (state.entry.methodId === optimisticPmId) state.entry.methodId = realPm.id;
            }
            renderAll();
          },
          () => {
            restoreListItem('channels', snapChannels, optimisticId);
            restoreListItem('paymentMethods', snapMethods, optimisticPmId);
          }
        );
      });
    });
  }

  function openFbGuideModal() {
    const html =
      '<div class="stack-sm">' +
      '<p class="helper-text">Thiết lập <strong>1 lần duy nhất</strong> trên gói Spark miễn phí của Firebase — sau đó bất kỳ ai cũng chỉ cần bấm <strong>Đăng nhập Google</strong> là có sổ riêng &amp; đồng bộ Realtime!</p>' +
      '<ol class="guide-steps">' +
      '<li>Vào <strong>console.firebase.google.com</strong> → tạo Project mới.</li>' +
      '<li>Vào <strong>Authentication → Sign-in method</strong> → bật <strong>Google</strong> (thêm domain GitHub Pages vào Authorized domains khi publish).</li>' +
      '<li>Vào <strong>Firestore Database</strong> → Create database → vào tab <strong>Rules</strong> dán nội dung <code>firestore.rules</code> rồi bấm Publish.</li>' +
      '<li>Vào <strong>Project Settings → Add Web App</strong> → copy object <code>firebaseConfig</code> dán vào file <code>firebase-config.js</code> (hoặc dán thẳng vào ô Cấu hình Firebase trong app).</li>' +
      '</ol>' +
      '<div class="btn-row">' +
      '<button type="button" class="btn btn-secondary" id="btnCopyFsRules">Copy firestore.rules</button>' +
      '<button type="button" class="btn btn-primary" id="btnCloseFbGuide">Đã hiểu</button>' +
      '</div>' +
      '</div>';

    openModal('Hướng dẫn bật Firebase (2 phút)', html, (body) => {
      body.querySelector('#btnCloseFbGuide').addEventListener('click', closeModal);
      body.querySelector('#btnCopyFsRules').addEventListener('click', async () => {
        try {
          const res = await fetch('./firestore.rules');
          if (!res.ok) throw new Error();
          const txt = await res.text();
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(txt);
          } else {
            const ta = document.createElement('textarea');
            ta.value = txt;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          showToast('Đã copy toàn bộ firestore.rules!', 'success');
        } catch (_) {
          showToast('Hãy mở file firestore.rules trong thư mục dự án để copy.', 'error');
        }
      });
    });
  }

  function openFbShareBookModal() {
    if (!fbAdapter) return;
    const info = fbAdapter.getActiveSessionInfo();
    if (!info.inviteCode) {
      showToast('Chưa có mã mời cho sổ này.', 'error');
      return;
    }

    let shareColor = '#e11d48';
    const html =
      '<form id="fbShareForm" class="stack-sm">' +
      '<p class="helper-text">Gửi link này cho người thân — họ bấm vào, đăng nhập Google 1 chạm là tự vào chung sổ với mã mời <strong>' +
      escapeHtml(info.inviteCode) +
      '</strong> và đồng bộ Realtime!</p>' +
      '<div class="field">' +
      '<label class="field-label-sm">Màu giao diện cài sẵn cho máy người nhận</label>' +
      '<div id="fbShColorPicker"></div>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="fbShMode">Chế độ xem Tổng quan cho người nhận</label>' +
      '<select id="fbShMode" class="input">' +
      '<option value="simple" selected>Đơn giản (gọn nhẹ, ẩn biểu đồ)</option>' +
      '<option value="full">Đầy đủ (bật đủ ' + DASHBOARD_WIDGETS.length + ' Dashboard)</option>' +
      '</select>' +
      '</div>' +
      '<label class="switch-label">' +
      '<input type="checkbox" id="fbShDark">' +
      '<span>Bật sẵn Chế độ tối (Dark Mode)</span>' +
      '</label>' +
      '<button type="submit" class="btn btn-primary btn-block">Copy link mời dùng chung</button>' +
      '</form>';

    openModal('Chia sẻ sổ Cloud Data', html, (body) => {
      mountGradientColorPicker(body.querySelector('#fbShColorPicker'), {
        initialHex: shareColor,
        onChange: (hex) => {
          shareColor = hex;
        }
      });

      body.querySelector('#fbShareForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        pushRecentColor(shareColor);
        const mode = body.querySelector('#fbShMode').value;
        const dark = body.querySelector('#fbShDark').checked ? '1' : '0';
        const shareUrl =
          window.location.origin +
          window.location.pathname +
          '?backend=firebase&invite=' +
          encodeURIComponent(info.inviteCode) +
          '&color=' +
          encodeURIComponent(shareColor) +
          '&dark=' +
          dark +
          '&mode=' +
          encodeURIComponent(mode);

        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(shareUrl);
          } else {
            const ta = document.createElement('textarea');
            ta.value = shareUrl;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          closeModal();
          showToast('Đã copy link mời Firebase Realtime!', 'success');
        } catch (_) {
          window.prompt('Copy link mời Firebase:', shareUrl);
        }
      });
    });
  }

  function syncCopyText(text) {
    // Synchronous copy inside user tap gesture (works reliably on iPhone Safari!)
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.top = '-9999px';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    ta.setSelectionRange(0, text.length);
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    ta.remove();
    return ok;
  }

  async function copyCodeGsToClipboard() {
    // If already pre-fetched, copy synchronously FIRST so iOS Safari never rejects with NotAllowedError!
    if (cachedCodeGsText) {
      let copied = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(cachedCodeGsText);
          copied = true;
        } catch (_) {
          copied = syncCopyText(cachedCodeGsText);
        }
      } else {
        copied = syncCopyText(cachedCodeGsText);
      }
      if (copied) {
        showToast('Đã copy toàn bộ Code.gs! Dán vào Apps Script rồi bấm Lưu (💾) & Triển khai nhé.', 'success');
        return;
      }
    }

    const txt = await prefetchCodeGs();
    if (!txt) {
      showToast('Không tải được Code.gs — kiểm tra kết nối mạng.', 'error');
      return;
    }

    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(txt);
        copied = true;
      }
    } catch (_) {
      copied = syncCopyText(txt);
    }

    if (copied) {
      showToast('Đã copy toàn bộ Code.gs! Dán vào Apps Script rồi bấm Lưu (💾) & Triển khai nhé.', 'success');
      return;
    }

    // Guaranteed fallback modal if iOS browser blocked async clipboard
    const html =
      '<div class="stack-sm">' +
      '<p class="helper-text">Chạm vào khung dưới → Chọn tất cả → Sao chép:</p>' +
      '<textarea id="manualCodeGsArea" class="input" rows="8" readonly></textarea>' +
      '<button type="button" class="btn btn-primary btn-block" id="btnManualCopyAgain">Sao chép ngay</button>' +
      '</div>';
    openModal('Copy Code.gs', html, (body) => {
      const area = body.querySelector('#manualCodeGsArea');
      area.value = txt;
      area.focus();
      area.select();
      body.querySelector('#btnManualCopyAgain').addEventListener('click', () => {
        if (syncCopyText(txt)) {
          closeModal();
          showToast('Đã copy toàn bộ Code.gs!', 'success');
        }
      });
    });
  }

  function openSelfHostGuideModal() {
    prefetchCodeGs();
    const html =
      '<div class="stack-sm">' +
      '<ol class="guide-steps">' +
      '<li>Bấm <strong>Mở Apps Script</strong> (tự tạo luôn file Google Sheet trên Drive của bạn — không cần tạo Sheet trước!) → xóa code mặc định, dán <code>Code.gs</code> rồi bấm <strong>Lưu (💾)</strong>.</li>' +
      '<li>Bấm <strong>Triển khai → Tùy chọn triển khai mới → biểu tượng ⚙️ → Ứng dụng web</strong> (<em>Thực thi: Tôi</em>, <em>Quyền truy cập: Bất kỳ ai</em>) → bấm <strong>Triển khai</strong> &amp; cấp quyền → copy link đuôi <code>/exec</code>.</li>' +
      '<li>Dán link <code>/exec</code> và gõ <strong>mã PIN muốn đặt</strong> ngay tại trang đầu Chi tiêu Pupi — app sẽ tự đặt PIN &amp; tự tạo đủ 6 bảng!</li>' +
      '</ol>' +
      '<div class="btn-row">' +
      '<a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener noreferrer" class="btn btn-secondary">Mở Apps Script</a>' +
      '<button type="button" class="btn btn-secondary" id="btnCopyCodeGs">Copy Code.gs</button>' +
      '<button type="button" class="btn btn-primary" id="btnCloseGuide">Đã hiểu</button>' +
      '</div>' +
      '</div>';

    openModal('Tạo sổ Google Sheets riêng', html, (body) => {
      body.querySelector('#btnCloseGuide').addEventListener('click', closeModal);
      body.querySelector('#btnCopyCodeGs').addEventListener('click', copyCodeGsToClipboard);
    });
  }

  function openShareBookModal() {
    const url = getSavedApiUrl();
    if (!url) {
      showToast('Chưa có URL /exec để chia sẻ sổ.', 'error');
      return;
    }

    let shareColor = '#e11d48';

    const html =
      '<form id="shareBookForm" class="stack-sm">' +
      '<p class="helper-text">Tạo link mời dùng chung đúng Google Sheet này. Link <strong>KHÔNG chứa mã PIN</strong> — bạn nhắn riêng mã PIN cho người nhận để họ mở khóa.</p>' +
      '<div class="field">' +
      '<label class="field-label-sm">Chọn màu giao diện cài sẵn cho máy người nhận</label>' +
      '<div id="shColorPicker"></div>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="shMode">Chế độ xem Tổng quan cho máy người nhận</label>' +
      '<select id="shMode" class="input">' +
      '<option value="simple" selected>Đơn giản (gọn nhẹ, ẩn biểu đồ)</option>' +
      '<option value="full">Đầy đủ (bật đủ 8 Dashboard)</option>' +
      '</select>' +
      '</div>' +
      '<label class="switch-label">' +
      '<input type="checkbox" id="shDark">' +
      '<span>Bật sẵn Chế độ tối (Dark Mode)</span>' +
      '</label>' +
      '<button type="submit" class="btn btn-primary btn-block">Copy link chia sẻ</button>' +
      '</form>';

    openModal('Chia sẻ sổ dùng chung', html, (body) => {
      mountGradientColorPicker(body.querySelector('#shColorPicker'), {
        initialHex: shareColor,
        onChange: (hex) => {
          shareColor = hex;
        }
      });

      body.querySelector('#shareBookForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        pushRecentColor(shareColor);
        const mode = body.querySelector('#shMode').value;
        const dark = body.querySelector('#shDark').checked ? '1' : '0';
        const shareUrl =
          window.location.origin +
          window.location.pathname +
          '?api=' +
          encodeURIComponent(url) +
          '&color=' +
          encodeURIComponent(shareColor) +
          '&dark=' +
          dark +
          '&mode=' +
          encodeURIComponent(mode);

        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(shareUrl);
          } else {
            const ta = document.createElement('textarea');
            ta.value = shareUrl;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
          }
          closeModal();
          showToast('Đã copy link chia sẻ! Gửi link này kèm mã PIN cho người dùng chung.', 'success');
        } catch (_) {
          window.prompt('Copy link chia sẻ (gửi kèm mã PIN riêng):', shareUrl);
        }
      });
    });
  }

  function openChangePinModal() {
    const html =
      '<form id="changePinForm" class="stack-sm">' +
      '<p class="helper-text">Mã PIN mới sẽ được cập nhật trực tiếp lên Google Apps Script (Script Properties) và áp dụng cho mọi thiết bị.</p>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="cpOldPin">Mã PIN hiện tại</label>' +
      '<input type="password" id="cpOldPin" class="input" inputmode="numeric" placeholder="Nhập PIN hiện tại" required>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="cpNewPin">Mã PIN mới (từ 4 số/ký tự)</label>' +
      '<input type="password" id="cpNewPin" class="input" inputmode="numeric" minlength="4" maxlength="32" placeholder="Nhập PIN mới" required>' +
      '</div>' +
      '<div class="field">' +
      '<label class="field-label-sm" for="cpConfirmPin">Nhập lại mã PIN mới</label>' +
      '<input type="password" id="cpConfirmPin" class="input" inputmode="numeric" minlength="4" maxlength="32" placeholder="Xác nhận PIN mới" required>' +
      '</div>' +
      '<button type="submit" class="btn btn-primary btn-block">Cập nhật mã PIN</button>' +
      '</form>';

    openModal('Đổi mã PIN bảo mật', html, (body) => {
      body.querySelector('#changePinForm').addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const oldPin = body.querySelector('#cpOldPin').value.trim();
        const newPin = body.querySelector('#cpNewPin').value.trim();
        const confirmPin = body.querySelector('#cpConfirmPin').value.trim();

        if (newPin.length < 4) {
          showToast('Mã PIN mới cần ít nhất 4 ký tự/số.', 'error');
          return;
        }
        if (newPin !== confirmPin) {
          showToast('Mã PIN xác nhận không khớp.', 'error');
          return;
        }

        const btn = ev.target.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Đang cập nhật...';

        try {
          const url = getSavedApiUrl();
          await apiCallWithCredentials(url, oldPin, 'changePin', { newPin });
          state.sessionPin = newPin;
          saveSheetsPinIfRemembered(newPin, getSheetsRememberPref());
          await saveLocalPinVerifier(url, newPin);
          $('cfgApiPin').value = newPin;
          closeModal();
          showToast('Đã đổi mã PIN mới thành công!', 'success');
        } catch (err) {
          const msg = err && err.message ? err.message : 'Không thể đổi mã PIN.';
          showToast(
            msg.indexOf('changePin') !== -1
              ? 'Cần dán Code.gs mới lên Apps Script và Triển khai phiên bản mới để đổi PIN từ ứng dụng.'
              : msg,
            'error'
          );
          btn.disabled = false;
          btn.textContent = 'Cập nhật mã PIN';
        }
      });
    });
  }

  function exportLocalBackup() {
    const payload = {
      exportedAt: new Date().toISOString(),
      app: 'chi-tieu-pwa',
      data: state.data
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'backup-chi-tieu-' + getTodayStr() + '.json';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Đã tải file sao lưu JSON.', 'success');
  }

  // ==================== RENDER ALL ====================
  function renderAll() {
    updateConnectionBanner();
    renderEntryFormState();
    renderOverview();
    renderDeferred();
    renderGoals();
    renderSettings();
  }

  // ==================== EVENT BINDING ====================
  function bindEvents() {
    // Dual Backend Switcher & Firebase Lock Screen Events
    $('lockBackendSwitch').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-backend-mode]');
      if (!btn) return;
      setLockBackendMode(btn.dataset.backendMode);
    });

    $('btnToggleFbConfig').addEventListener('click', () => {
      const box = $('fbConfigSetupBox');
      const hidden = box.classList.toggle('hidden');
      if (!hidden) {
        const cur = getFirebaseConfig();
        if (cur) $('fbConfigJsonInput').value = JSON.stringify(cur, null, 2);
        $('fbConfigJsonInput').focus();
      }
    });

    $('btnSaveFbConfig').addEventListener('click', () => {
      const raw = $('fbConfigJsonInput').value.trim();
      try {
        // Support pasting either strict JSON or JS object snippet from Firebase Console
        const cleaned = raw
          .replace(/^[\s\S]*?(\{[\s\S]*\})[\s\S]*$/, '$1')
          .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
          .replace(/'/g, '"')
          .replace(/,\s*}/g, '}');
        const parsed = JSON.parse(cleaned);
        if (!parsed.apiKey || !parsed.projectId) {
          throw new Error('Thiếu apiKey hoặc projectId.');
        }
        localStorage.setItem(STORAGE_KEYS.FB_CONFIG, JSON.stringify(parsed));
        $('fbConfigSetupBox').classList.add('hidden');
        $('fbLockError').classList.add('hidden');
        setLockBackendMode('firebase');
        showToast('Đã lưu cấu hình Firebase! Bấm "Đăng nhập bằng Google" để vào ngay.', 'success');
      } catch (err) {
        showFbLockError('Firebase Config chưa đúng định dạng: ' + (err.message || 'JSON không hợp lệ'));
      }
    });

    $('btnFbGoogleSignIn').addEventListener('click', handleFirebaseGoogleSignIn);
    if ($('btnFbSwitchAccount')) {
      $('btnFbSwitchAccount').addEventListener('click', async () => {
        if (fbAdapter) await fbAdapter.signOutFirebase();
        localStorage.removeItem(STORAGE_KEYS.FB_BOOK_ID);
        localStorage.removeItem(STORAGE_KEYS.CACHE);
        updateFbLockSessionUI();
        showToast('Đã đăng xuất tài khoản cũ. Bấm Đăng nhập bằng Google để chọn Gmail khác.', 'success');
      });
    }
    $('btnOpenFbGuide').addEventListener('click', openFbGuideModal);

    // Firebase Settings Card Events
    $('btnFbShareBook').addEventListener('click', openFbShareBookModal);
    $('btnFbRegenInvite').addEventListener('click', async () => {
      const info = fbAdapter ? fbAdapter.getActiveSessionInfo() : {};
      const ok = await showConfirmModal({
        title: info.inviteCode ? 'Đổi mã mời mới?' : 'Tạo mã mời chia sẻ sổ?',
        message: info.inviteCode
          ? 'Mã mời cũ sẽ ngừng hoạt động ngay lập tức. Các thành viên đã vào sổ vẫn tiếp tục dùng bình thường.'
          : 'Tạo mã mời bảo mật 8 ký tự để gửi cho người thân vào dùng chung sổ này.',
        confirmText: info.inviteCode ? 'Đổi mã' : 'Tạo mã mời',
        danger: false
      });
      if (!ok || !fbAdapter) return;
      try {
        const newCode = await fbAdapter.regenerateInviteCode();
        renderSettings();
        showToast('Đã tạo mã mời mới: ' + newCode, 'success');
      } catch (err) {
        showToast(err.message || 'Không thể đổi mã mời.', 'error');
      }
    });

    if ($('btnFbDisableInvite')) {
      $('btnFbDisableInvite').addEventListener('click', async () => {
        const ok = await showConfirmModal({
          title: 'Khóa mã mời hiện tại?',
          message: 'Không ai có thể dùng mã mời để tham gia thêm vào sổ này cho tới khi bạn chủ động tạo mã mới. Các thành viên hiện tại vẫn dùng bình thường.',
          confirmText: 'Khóa mã mời',
          danger: true
        });
        if (!ok || !fbAdapter) return;
        try {
          await fbAdapter.disableInviteCode();
          renderSettings();
          showToast('Đã khóa chia sẻ mã mời — sổ hoàn toàn riêng tư!', 'success');
        } catch (err) {
          showToast(err.message || 'Không thể khóa mã mời.', 'error');
        }
      });
    }

    $('btnFbJoinBook').addEventListener('click', async () => {
      const code = ($('fbJoinCodeInput').value || '').trim().toUpperCase();
      if (!code) {
        showToast('Vui lòng nhập mã mời 6 ký tự.', 'error');
        return;
      }
      try {
        await finishFirebaseUnlock(code);
        $('fbJoinCodeInput').value = '';
        renderSettings();
        showToast('Đã tham gia sổ dùng chung thành công!', 'success');
      } catch (err) {
        showToast(err.message || 'Không thể tham gia sổ bằng mã mời này.', 'error');
      }
    });

    $('btnFbSignOut').addEventListener('click', async () => {
      const ok = await showConfirmModal({
        title: 'Đăng xuất Cloud Data?',
        message: 'Bạn có thể đăng nhập lại bằng Google hoặc chuyển sang Data cá nhân bất cứ lúc nào.',
        confirmText: 'Đăng xuất',
        danger: true
      });
      if (!ok) return;
      if (fbAdapter) await fbAdapter.signOutFirebase();
      localStorage.removeItem(STORAGE_KEYS.FB_BOOK_ID);
      localStorage.removeItem(STORAGE_KEYS.CACHE);
      state.data = cloneDefaultData();
      renderAll();
      renderLockScreen('Đã đăng xuất và xóa cache dữ liệu khỏi thiết bị này.');
    });

    // Lock Screen Events
    wireSecretToggle($('lockPinInput'), $('btnToggleLockPinMask'));
    wireSecretToggle($('cfgApiUrl'), $('btnToggleUrlMask'));
    wireSecretToggle($('cfgApiPin'), $('btnTogglePinMask'));

    $('lockForm').addEventListener('submit', handleUnlockSubmit);
    $('btnToggleLockUrl').addEventListener('click', () => {
      const hidden = $('lockUrlField').classList.toggle('hidden');
      $('btnToggleLockUrl').textContent = hidden ? 'Đổi sổ Google Sheets' : 'Ẩn ô URL';
      if (!hidden) $('lockApiUrl').focus();
    });
    if ($('btnCreateSheetTemplate')) {
      $('btnCreateSheetTemplate').addEventListener('click', () => {
        const box = $('sheetTemplateBox');
        if (!box) return;
        const willShow = box.classList.contains('hidden');
        box.classList.toggle('hidden', !willShow);
        if (willShow) {
          prefetchCodeGs();
          $('lockUrlField').classList.remove('hidden');
          $('btnToggleLockUrl').textContent = 'Ẩn ô URL';
          $('lockApiUrl').focus();
        }
      });
    }
    if ($('btnCloseSheetTemplate')) {
      $('btnCloseSheetTemplate').addEventListener('click', () => {
        $('sheetTemplateBox').classList.add('hidden');
      });
    }
    if ($('btnQuickCopyCodeGs')) {
      $('btnQuickCopyCodeGs').addEventListener('click', copyCodeGsToClipboard);
    }
    if ($('cbSheetsRememberLogin')) {
      $('cbSheetsRememberLogin').addEventListener('change', (e) => {
        const checked = Boolean(e.target.checked);
        localStorage.setItem(STORAGE_KEYS.SHEETS_REMEMBER, checked ? 'true' : 'false');
        if (!checked) localStorage.removeItem(STORAGE_KEYS.SHEETS_SAVED_PIN);
      });
    }
    if ($('cbFbRememberLogin')) {
      $('cbFbRememberLogin').addEventListener('change', async (e) => {
        const checked = Boolean(e.target.checked);
        localStorage.setItem(STORAGE_KEYS.FB_REMEMBER, checked ? 'true' : 'false');
        if (fbAdapter && fbInitialized && fbAdapter.setAuthRemember) {
          await fbAdapter.setAuthRemember(checked);
        }
      });
    }
    $('btnOpenSelfHostGuide').addEventListener('click', openSelfHostGuideModal);

    // Bottom tab navigation
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.target));
    });

    $('btnToggleDarkHeader').addEventListener('click', () => {
      const nextDark = !getSavedDarkMode();
      applyAppAppearance(getSavedAppColor(), nextDark, true);
      renderEntryMembers();
      showToast(nextDark ? 'Đã bật Chế độ tối.' : 'Đã chuyển sang Chế độ sáng.', 'success');
    });
    $('btnSync').addEventListener('click', () => syncFromServer(false));
    $('btnLockApp').addEventListener('click', () => lockApp());
    $('btnOpenConnectFromBanner').addEventListener('click', () => switchTab('settings'));

    // Custom Confirm Dialog events
    $('btnConfirmCancel').addEventListener('click', () => finishConfirmModal(false));
    $('btnConfirmOk').addEventListener('click', () => finishConfirmModal(true));
    let confirmBackdropDown = false;
    $('confirmBackdrop').addEventListener('pointerdown', (e) => {
      confirmBackdropDown = e.target === $('confirmBackdrop');
    });
    $('confirmBackdrop').addEventListener('click', (e) => {
      if (confirmBackdropDown && e.target === $('confirmBackdrop')) finishConfirmModal(false);
      confirmBackdropDown = false;
    });

    // Modal close — only close on backdrop tap if pointerdown ALSO started on backdrop
    // (prevents closing modal when selecting text or dragging color picker outside modal edge)
    let modalBackdropDown = false;
    $('btnCloseModal').addEventListener('click', closeModal);
    $('modalBackdrop').addEventListener('pointerdown', (e) => {
      modalBackdropDown = e.target === $('modalBackdrop');
    });
    $('modalBackdrop').addEventListener('click', (e) => {
      if (modalBackdropDown && e.target === $('modalBackdrop')) {
        closeModal();
      }
      modalBackdropDown = false;
    });

    // ---- Entry Tab Events ----
    attachNumericFormatter($('txAmount'), false);
    $('txAmount').addEventListener('input', updateSchedulePreview);

    document.querySelectorAll('[data-tx-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.entry.type = btn.dataset.txType;
        state.entry.categoryId = '';
        renderEntryFormState();
      });
    });

    document.querySelectorAll('[data-add-amount]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cur = parseVndInput($('txAmount').value);
        const add = parseInt(btn.dataset.addAmount, 10) || 0;
        $('txAmount').value = formatNumberDots(cur + add);
        updateSchedulePreview();
      });
    });

    $('btnClearAmount').addEventListener('click', () => {
      $('txAmount').value = '';
      updateSchedulePreview();
      $('txAmount').focus();
    });

    $('ownerSingleGroup').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-owner]');
      if (!btn) return;
      state.entry.owner = btn.dataset.owner;
      renderEntryMembers();
    });

    $('btnQuickAddMember').addEventListener('click', () => {
      if (!hasConnectionConfig()) {
        showToast('Kết nối Google Sheets trước để lưu thành viên.', 'error');
        switchTab('settings');
        return;
      }
      openMemberModal(null);
    });

    $('txTransferFrom').addEventListener('change', (e) => {
      const nextFrom = e.target.value;
      if (nextFrom === state.entry.transferTo) {
        state.entry.transferTo = state.entry.transferFrom;
      }
      state.entry.transferFrom = nextFrom;
      renderEntryMembers();
    });

    $('txTransferTo').addEventListener('change', (e) => {
      const nextTo = e.target.value;
      if (nextTo === state.entry.transferFrom) {
        state.entry.transferFrom = state.entry.transferTo;
      }
      state.entry.transferTo = nextTo;
      renderEntryMembers();
    });

    $('btnSwapTransfer').addEventListener('click', () => {
      const tmp = state.entry.transferFrom;
      state.entry.transferFrom = state.entry.transferTo;
      state.entry.transferTo = tmp;
      renderEntryMembers();
    });

    $('methodGrid').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-method-id]');
      if (!btn) return;
      applyMethodDefaults(btn.dataset.methodId);
    });

    $('txOldDebtToggle').addEventListener('change', (e) => {
      state.entry.oldDebt = e.target.checked;
      if (state.entry.oldDebt) {
        if (!$('txOldDebtDueMonth').value) {
          $('txOldDebtDueMonth').value = getCurrentMonthStr();
        }
        syncOldDebtDateFromDueMonth();
      } else {
        $('txDate').value = getTodayStr();
        const method = getMethodById(state.entry.methodId);
        const channel = method ? getChannelById(method.channelId) : null;
        const inst = Math.max(1, parseInt($('txInstallments').value, 10) || 1);
        const rate = resolveMethodRate(method, channel, inst);
        $('txMonthlyRatePct').value = formatRatePct(rate);
      }
      updateDeferredOptionsUI();
    });

    $('txOldDebtDueMonth').addEventListener('change', syncOldDebtDateFromDueMonth);

    $('txInstallments').addEventListener('input', () => {
      const inst = Math.max(1, parseInt($('txInstallments').value, 10) || 1);
      const method = getMethodById(state.entry.methodId);
      const channel = method ? getChannelById(method.channelId) : null;
      if (!state.entry.oldDebt && method && method.rateMode === 'default' && channel) {
        $('txMonthlyRatePct').value = formatRatePct(resolveMethodRate(method, channel, inst));
      }
      updateSchedulePreview();
    });

    $('txMonthlyRatePct').addEventListener('input', updateSchedulePreview);
    $('txDate').addEventListener('change', updateSchedulePreview);

    $('categoryChips').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-cat-id]');
      if (!chip) return;
      state.entry.categoryId = chip.dataset.catId;
      renderCategoryChips();
    });

    $('btnQuickAddCategory').addEventListener('click', () => {
      if (!hasConnectionConfig()) {
        showToast('Kết nối Google Sheets trước để lưu danh mục.', 'error');
        switchTab('settings');
        return;
      }
      openCategoryModal(null, state.entry.type === 'income' ? 'income' : 'expense');
    });

    $('btnCancelEdit').addEventListener('click', resetEntryForm);
    $('txForm').addEventListener('submit', handleSubmitTransaction);

    // ---- Overview Tab Events ----
    $('btnOpenDashGallery').addEventListener('click', openDashboardGalleryModal);

    $('btnToggleReorderDash').addEventListener('click', () => {
      state.overview.reordering = !state.overview.reordering;
      applyDashboardLayout();
    });

    $('btnDoneReorderDash').addEventListener('click', () => {
      state.overview.reordering = false;
      applyDashboardLayout();
      showToast('Đã lưu vị trí các biểu đồ.', 'success');
    });

    // Reorder buttons (▲ ▼ ✕) and HTML5 Drag-and-Drop on dashboard cards
    const dashContainer = $('ovDashboardsContainer');
    let draggedDashId = '';

    dashContainer.addEventListener('click', (e) => {
      if (e.target.closest('[data-close-selected-day]')) {
        state.overview.selectedDate = '';
        renderOverview();
        return;
      }

      const removeBtn = e.target.closest('[data-remove-dash]');
      if (removeBtn) {
        const id = removeBtn.dataset.removeDash;
        saveDashboardOrder(getDashboardOrder().filter((x) => x !== id));
        showToast('Đã gỡ biểu đồ khỏi Tổng quan.', 'success');
        return;
      }

      const moveBtn = e.target.closest('[data-move-dash]');
      if (moveBtn) {
        const card = moveBtn.closest('.dash-widget-card[data-dashboard-id]');
        if (card) moveDashboard(card.dataset.dashboardId, moveBtn.dataset.moveDash);
        return;
      }

      const dayEl = e.target.closest('[data-select-day]');
      if (dayEl) {
        const dStr = dayEl.dataset.selectDay;
        const fromHL = Boolean(dayEl.closest('#ovDailyHighlightsCard'));
        state.overview.selectedDateSource = fromHL ? 'hl' : 'chart';
        state.overview.selectedDate = state.overview.selectedDate === dStr ? '' : dStr;
        renderOverview();
      }
    });

    dashContainer.addEventListener('dragstart', (e) => {
      if (!state.overview.reordering) return;
      const card = e.target.closest('.dash-widget-card[data-dashboard-id]');
      if (!card) return;
      draggedDashId = card.dataset.dashboardId;
      card.classList.add('dragging');
      if (e.dataTransfer) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', draggedDashId);
      }
    });

    dashContainer.addEventListener('dragover', (e) => {
      if (!state.overview.reordering || !draggedDashId) return;
      const targetCard = e.target.closest('.dash-widget-card[data-dashboard-id]');
      if (!targetCard || targetCard.dataset.dashboardId === draggedDashId) return;
      e.preventDefault();
      dashContainer.querySelectorAll('.dash-widget-card.drag-over').forEach((c) => {
        if (c !== targetCard) c.classList.remove('drag-over');
      });
      targetCard.classList.add('drag-over');
    });

    dashContainer.addEventListener('dragleave', (e) => {
      const targetCard = e.target.closest('.dash-widget-card[data-dashboard-id]');
      if (targetCard) targetCard.classList.remove('drag-over');
    });

    dashContainer.addEventListener('drop', (e) => {
      if (!state.overview.reordering || !draggedDashId) return;
      e.preventDefault();
      const targetCard = e.target.closest('.dash-widget-card[data-dashboard-id]');
      dashContainer.querySelectorAll('.dash-widget-card.drag-over').forEach((c) => c.classList.remove('drag-over'));
      if (!targetCard) return;
      const targetId = targetCard.dataset.dashboardId;
      if (!targetId || targetId === draggedDashId) return;

      const order = getDashboardOrder();
      const fromIdx = order.indexOf(draggedDashId);
      const toIdx = order.indexOf(targetId);
      if (fromIdx === -1 || toIdx === -1) return;
      const next = order.slice();
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      saveDashboardOrder(next);
    });

    dashContainer.addEventListener('dragend', () => {
      draggedDashId = '';
      dashContainer
        .querySelectorAll('.dash-widget-card.dragging, .dash-widget-card.drag-over')
        .forEach((c) => c.classList.remove('dragging', 'drag-over'));
    });

    $('btnPrevMonth').addEventListener('click', () => {
      state.overview.month = addMonthsYM(state.overview.month, -1);
      renderOverview();
    });

    $('btnPrevYear').addEventListener('click', () => {
      state.overview.year -= 1;
      renderYearOverview();
    });
    $('btnNextYear').addEventListener('click', () => {
      state.overview.year += 1;
      renderYearOverview();
    });
    $('btnNextMonth').addEventListener('click', () => {
      state.overview.month = addMonthsYM(state.overview.month, 1);
      renderOverview();
    });

    $('overviewMonthPicker').addEventListener('change', (e) => {
      if (e.target.value) {
        state.overview.month = e.target.value;
        renderOverview();
      }
    });

    $('ovBreakdownSwitch').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-breakdown-type]');
      if (!btn) return;
      state.overview.breakdownType = btn.dataset.breakdownType;
      renderOverview();
    });

    $('ovDailyViewSwitch').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-daily-view]');
      if (!btn) return;
      state.overview.dailyView = btn.dataset.dailyView;
      renderOverview();
    });

    $('ovDailyMetricSwitch').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-daily-metric]');
      if (!btn) return;
      state.overview.dailyMetric = btn.dataset.dailyMetric;
      renderOverview();
    });

    $('ovTrend6Wrap').addEventListener('click', (e) => {
      const col = e.target.closest('[data-jump-month]');
      if (!col) return;
      state.overview.month = col.dataset.jumpMonth;
      state.overview.selectedDate = '';
      renderOverview();
    });

    $('ovTypeFilter').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      state.overview.filterType = btn.dataset.filter;
      renderOverview();
    });

    $('ovTxList').addEventListener('click', (e) => {
      const editBtn = e.target.closest('[data-edit-tx]');
      if (editBtn) {
        startEditTransaction(editBtn.dataset.editTx);
        return;
      }
      const delBtn = e.target.closest('[data-del-tx]');
      if (delBtn) {
        handleDeleteTransaction(delBtn.dataset.delTx);
      }
    });

    // ---- Deferred Tab Events ----
    $('deferredChannelFilter').addEventListener('change', (e) => {
      state.deferred.channelFilter = e.target.value;
      renderSchedule12Months();
    });

    if ($('deferredRangeSwitch')) {
      $('deferredRangeSwitch').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-sched-months]');
        if (!btn) return;
        state.deferred.monthsCount = Number(btn.dataset.schedMonths) || 3;
        document.querySelectorAll('#deferredRangeSwitch [data-sched-months]').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        renderSchedule12Months();
      });
    }

    // ---- Overview Day/Month Transaction Switcher ----
    if ($('ovTxModeSwitch')) {
      $('ovTxModeSwitch').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-tx-mode]');
        if (!btn) return;
        state.overview.txMode = btn.dataset.txMode === 'month' ? 'month' : 'day';
        if (state.overview.txMode === 'day') state.overview.txDate = state.overview.txDate || getTodayStr();
        renderOverview();
      });
    }
    if ($('btnPrevTxDay')) {
      $('btnPrevTxDay').addEventListener('click', () => {
        state.overview.txDate = addDaysYMD(state.overview.txDate || getTodayStr(), -1);
        renderOverview();
      });
    }
    if ($('btnNextTxDay')) {
      $('btnNextTxDay').addEventListener('click', () => {
        state.overview.txDate = addDaysYMD(state.overview.txDate || getTodayStr(), 1);
        renderOverview();
      });
    }
    if ($('ovTxDatePicker')) {
      $('ovTxDatePicker').addEventListener('change', (e) => {
        if (e.target.value) {
          state.overview.txDate = e.target.value;
          renderOverview();
        }
      });
    }
    if ($('btnJumpTxToday')) {
      $('btnJumpTxToday').addEventListener('click', () => {
        state.overview.txDate = getTodayStr();
        renderOverview();
      });
    }

    // Auto-rollover to fresh day list when returning after midnight
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && syncTodayRollover() && state.unlocked) {
        renderOverview();
      }
    });

    // ---- Deferred Fixed Costs & Future Forecast Events ----
    if ($('btnAddFixedCost')) {
      $('btnAddFixedCost').addEventListener('click', () => openFixedCostModal(null));
    }
    if ($('fixedCostsList')) {
      $('fixedCostsList').addEventListener('click', async (e) => {
        const toggleBtn = e.target.closest('[data-toggle-fc]');
        if (toggleBtn) {
          const tid = toggleBtn.dataset.toggleFc;
          const trid = resolveServerId(tid);
          const fc = getFixedCosts().find((x) => x.id === tid || x.id === trid);
          if (!fc) return;
          const snapshot = getFixedCosts().slice();
          const updated = { ...fc, active: fc.active === false };
          const idx = state.data.fixedCosts.findIndex((x) => x.id === fc.id);
          if (idx !== -1) state.data.fixedCosts[idx] = updated;
          saveCachedData();
          renderAll();
          enqueueBackgroundWrite(
            async () => {
              await apiCall('saveFixedCost', { ...updated, id: resolveServerId(updated.id) });
            },
            () => {
              state.data.fixedCosts = snapshot;
            }
          );
          return;
        }
        const editBtn = e.target.closest('[data-edit-fc]');
        if (editBtn) {
          const eid = editBtn.dataset.editFc;
          const erid = resolveServerId(eid);
          const fc = getFixedCosts().find((x) => x.id === eid || x.id === erid);
          if (fc) openFixedCostModal(fc);
          return;
        }
        const delBtn = e.target.closest('[data-del-fc]');
        if (delBtn) {
          const id = delBtn.dataset.delFc;
          const rid = resolveServerId(id);
          const ok = await showConfirmModal({
            title: 'Xóa chi phí cố định?',
            message: 'Khoản này sẽ không còn được tính vào Dự chi các tháng tới.',
            confirmText: 'Xóa',
            danger: true
          });
          if (!ok) return;
          const snapshot = getFixedCosts().slice();
          state.data.fixedCosts = snapshot.filter((x) => x.id !== id && x.id !== rid);
          saveCachedData();
          renderAll();
          enqueueBackgroundWrite(
            async () => {
              const sid = resolveServerId(id);
              if (!String(sid).startsWith('tmp_')) await apiCall('deleteFixedCost', { id: sid });
            },
            () => {
              state.data.fixedCosts = snapshot;
            }
          );
        }
      });
    }
    if ($('deferredForecastRange')) {
      $('deferredForecastRange').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-fc-months]');
        if (!btn) return;
        state.deferred.forecastMonths = Number(btn.dataset.fcMonths) || 6;
        renderDeferredForecastCard();
      });
    }

    // ---- Goals Tab (Hũ tiết kiệm & Mượn nợ có kỳ hạn) Events ----
    if ($('goalsSubTabSwitch')) {
      $('goalsSubTabSwitch').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-goals-view]');
        if (!btn) return;
        state.goals.view = btn.dataset.goalsView === 'loans' ? 'loans' : 'jars';
        renderGoals();
      });
    }
    if ($('btnAddJar')) {
      $('btnAddJar').addEventListener('click', () => openJarModal(null));
    }
    if ($('jarsList')) {
      $('jarsList').addEventListener('click', async (e) => {
        const dep = e.target.closest('[data-jar-deposit]');
        if (dep) {
          const jid = dep.dataset.jarDeposit;
          const jrid = resolveServerId(jid);
          const j = getJars().find((x) => x.id === jid || x.id === jrid);
          if (j) openJarMoveModal(j, 'deposit');
          return;
        }
        const wd = e.target.closest('[data-jar-withdraw]');
        if (wd) {
          const jid = wd.dataset.jarWithdraw;
          const jrid = resolveServerId(jid);
          const j = getJars().find((x) => x.id === jid || x.id === jrid);
          if (j) openJarMoveModal(j, 'withdraw');
          return;
        }
        const ed = e.target.closest('[data-edit-jar]');
        if (ed) {
          const jid = ed.dataset.editJar;
          const jrid = resolveServerId(jid);
          const j = getJars().find((x) => x.id === jid || x.id === jrid);
          if (j) openJarModal(j);
          return;
        }
        const del = e.target.closest('[data-del-jar]');
        if (del) {
          const id = del.dataset.delJar;
          const rid = resolveServerId(id);
          const ok = await showConfirmModal({
            title: 'Xóa hũ tiết kiệm?',
            message: 'Hũ tiết kiệm này sẽ bị xóa khỏi danh sách (không xóa các giao dịch tiền mặt cũ).',
            confirmText: 'Xóa',
            danger: true
          });
          if (!ok) return;
          const snapshot = getJars().slice();
          state.data.jars = snapshot.filter((x) => x.id !== id && x.id !== rid);
          saveCachedData();
          renderGoals();
          enqueueBackgroundWrite(
            async () => {
              const sid = resolveServerId(id);
              if (!String(sid).startsWith('tmp_')) await apiCall('deleteJar', { id: sid });
            },
            () => {
              state.data.jars = snapshot;
            }
          );
        }
      });
    }
    if ($('btnAddLoan')) {
      $('btnAddLoan').addEventListener('click', () => openLoanModal(null));
    }
    if ($('loansDirFilter')) {
      $('loansDirFilter').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-loan-dir]');
        if (!btn) return;
        state.goals.loanDir = btn.dataset.loanDir || 'all';
        renderLoans();
      });
    }
    if ($('loansList')) {
      $('loansList').addEventListener('click', async (e) => {
        const pay = e.target.closest('[data-loan-pay]');
        if (pay) {
          await handlePayLoanTerm(pay.dataset.loanPay, false);
          return;
        }
        const settle = e.target.closest('[data-loan-settle]');
        if (settle) {
          await handlePayLoanTerm(settle.dataset.loanSettle, true);
          return;
        }
        const ed = e.target.closest('[data-edit-loan]');
        if (ed) {
          const lid = ed.dataset.editLoan;
          const lrid = resolveServerId(lid);
          const l = getLoans().find((x) => x.id === lid || x.id === lrid);
          if (l) openLoanModal(l);
          return;
        }
        const del = e.target.closest('[data-del-loan]');
        if (del) {
          const id = del.dataset.delLoan;
          const rid = resolveServerId(id);
          const ok = await showConfirmModal({
            title: 'Xóa khoản nợ có kỳ hạn?',
            message: 'Khoản nợ này sẽ được gỡ khỏi danh sách và lịch dự báo.',
            confirmText: 'Xóa',
            danger: true
          });
          if (!ok) return;
          const snapshot = getLoans().slice();
          state.data.loans = snapshot.filter((x) => x.id !== id && x.id !== rid);
          saveCachedData();
          renderAll();
          enqueueBackgroundWrite(
            async () => {
              const sid = resolveServerId(id);
              if (!String(sid).startsWith('tmp_')) await apiCall('deleteLoan', { id: sid });
            },
            () => {
              state.data.loans = snapshot;
            }
          );
        }
      });
    }

    // ---- Global Financial Term "!" Info Tip Delegation ----
    document.addEventListener('click', (e) => {
      const tipBtn = e.target.closest('[data-info-tip]');
      if (tipBtn) {
        e.preventDefault();
        e.stopPropagation();
        openInfoTip(tipBtn.dataset.infoTip);
      }
    });
    if ($('btnCloseInfoTip')) {
      $('btnCloseInfoTip').addEventListener('click', closeInfoTip);
    }
    if ($('infoTipBackdrop')) {
      $('infoTipBackdrop').addEventListener('click', (e) => {
        if (e.target === $('infoTipBackdrop')) closeInfoTip();
      });
    }

    $('deferredChannelCards').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pay-bill-channel]');
      if (!btn) return;
      openBillPayModal({
        channelId: btn.dataset.payBillChannel,
        billMonthRef: btn.dataset.payBillMonth,
        suggestedAmount: Number(btn.dataset.payBillAmount) || 0
      });
    });

    $('schedule12List').addEventListener('click', (e) => {
      const payBtn = e.target.closest('[data-pay-bill-channel]');
      if (payBtn) {
        openBillPayModal({
          channelId: payBtn.dataset.payBillChannel,
          billMonthRef: payBtn.dataset.payBillMonth,
          suggestedAmount: Number(payBtn.dataset.payBillAmount) || 0
        });
        return;
      }
      const toggleBtn = e.target.closest('[data-toggle-month]');
      if (toggleBtn) {
        const ym = toggleBtn.dataset.toggleMonth;
        state.deferred.expandedMonths[ym] = !state.deferred.expandedMonths[ym];
        renderSchedule12Months();
      }
    });

    // Installment Calculator Events
    attachNumericFormatter($('calcAmount'), false);
    ['calcAmount', 'calcInstallments', 'calcRatePct'].forEach((id) => {
      $(id).addEventListener('input', renderInstallmentCalculator);
    });
    $('calcDate').addEventListener('change', renderInstallmentCalculator);
    $('calcChannel').addEventListener('change', () => {
      const ch = getChannelById($('calcChannel').value);
      const inst = Math.max(1, parseInt($('calcInstallments').value, 10) || 1);
      if (ch) {
        const defaultRate = inst <= 1 ? ch.defaultRate1m : ch.defaultRateMulti;
        $('calcRatePct').value = formatRatePct(defaultRate);
      }
      renderInstallmentCalculator();
    });

    $('calcQuickTerms').addEventListener('click', (e) => {
      const termBtn = e.target.closest('[data-term]');
      if (termBtn) {
        const inst = parseInt(termBtn.dataset.term, 10);
        $('calcInstallments').value = String(inst);
        const ch = getChannelById($('calcChannel').value);
        if (ch) {
          const defaultRate = inst <= 1 ? ch.defaultRate1m : ch.defaultRateMulti;
          $('calcRatePct').value = formatRatePct(defaultRate);
        }
        renderInstallmentCalculator();
      }
    });

    $('btnCalcZeroRate').addEventListener('click', () => {
      $('calcRatePct').value = '0';
      renderInstallmentCalculator();
    });

    attachNumericFormatter($('ovForecastLivingInput'), false);
    $('ovForecastLivingInput').addEventListener('input', () => {
      const val = parseVndInput($('ovForecastLivingInput').value);
      const curPlan = getBudgetPlan();
      localStorage.setItem(
        STORAGE_KEYS.BUDGET_PLAN,
        JSON.stringify({
          fixedMonthlyIncome: curPlan.fixedMonthlyIncome,
          fixedMonthlyExpense: val,
          budgetWarnPct: curPlan.budgetWarnPct
        })
      );
      if (!state.data.config) state.data.config = {};
      state.data.config.fixedMonthlyExpense = val;
      renderFutureForecastDashboard(computeBalances());
    });

    // ---- Settings Tab Events ----
    attachNumericFormatter($('cfgFixedIncome'), false);
    attachNumericFormatter($('cfgFixedExpense'), false);

    $('btnSaveBudgetPlan').addEventListener('click', async () => {
      const fixedMonthlyIncome = parseVndInput($('cfgFixedIncome').value);
      const fixedMonthlyExpense = parseVndInput($('cfgFixedExpense').value);
      const budgetWarnPct = Math.min(100, Math.max(10, parseInt($('cfgWarnPct').value, 10) || 80));

      // Save immediately in local fallback & state so alerts/forecast update instantly
      localStorage.setItem(
        STORAGE_KEYS.BUDGET_PLAN,
        JSON.stringify({ fixedMonthlyIncome, fixedMonthlyExpense, budgetWarnPct })
      );
      if (!state.data.config) state.data.config = {};
      state.data.config.fixedMonthlyIncome = fixedMonthlyIncome;
      state.data.config.fixedMonthlyExpense = fixedMonthlyExpense;
      state.data.config.budgetWarnPct = budgetWarnPct;

      const btn = $('btnSaveBudgetPlan');
      btn.disabled = true;
      btn.textContent = 'Đang lưu...';

      try {
        if (hasConnectionConfig()) {
          const res = await apiCall('saveConfig', {
            fixedMonthlyIncome,
            fixedMonthlyExpense,
            budgetWarnPct,
            displayCurrency: (state.data.config && state.data.config.displayCurrency) || 'VND'
          });
          if (res && res.config) {
            state.data.config = {
              ...res.config,
              fixedMonthlyIncome:
                res.config.fixedMonthlyIncome !== undefined ? res.config.fixedMonthlyIncome : fixedMonthlyIncome,
              fixedMonthlyExpense:
                res.config.fixedMonthlyExpense !== undefined ? res.config.fixedMonthlyExpense : fixedMonthlyExpense,
              budgetWarnPct: res.config.budgetWarnPct !== undefined ? res.config.budgetWarnPct : budgetWarnPct
            };
          }
        }
        saveCachedData();
        renderOverview();
        showToast('Đã lưu kế hoạch thu nhập & chi tiêu cố định.', 'success');
      } catch (err) {
        saveCachedData();
        renderOverview();
        showToast('Đã lưu cục bộ (cập nhật Code.gs mới để đồng bộ lên Google Sheets).', 'warning');
      } finally {
        btn.disabled = false;
        btn.textContent = 'Lưu kế hoạch';
      }
    });

    $('btnToggleAppColorPicker').addEventListener('click', () => {
      const box = $('appCustomColorPicker');
      const isHidden = box.classList.toggle('hidden');
      $('btnToggleAppColorPicker').setAttribute('aria-expanded', isHidden ? 'false' : 'true');
      $('appColorToggleLabel').textContent = isHidden ? 'Chọn màu ▾' : 'Thu gọn ▴';
      if (!isHidden) {
        renderAppColorPicker();
      }
    });

    $('btnSaveConnection').addEventListener('click', async () => {
      const url = $('cfgApiUrl').value.trim();
      const pin = $('cfgApiPin').value.trim();
      if (!url || !pin) {
        showToast('Vui lòng nhập đủ Web App URL và mã PIN.', 'error');
        return;
      }
      if (!isValidAppsScriptUrl(url)) {
        showToast('URL phải có dạng https://script.google.com/macros/s/.../exec', 'error');
        return;
      }
      saveConnectionConfig(url, pin);
      await syncFromServer(false);
    });

    $('btnCopyShareLink').addEventListener('click', openShareBookModal);

    $('btnChangePin').addEventListener('click', openChangePinModal);
    $('btnLockFromSettings').addEventListener('click', () => lockApp());

    $('btnClearConnection').addEventListener('click', async () => {
      const ok = await showConfirmModal({
        title: 'Đổi sổ / Xóa kết nối?',
        message: 'URL sổ Google Sheets và bộ nhớ đệm trên thiết bị này sẽ bị xóa (dữ liệu trên Google Sheet vẫn an toàn).',
        confirmText: 'Xóa kết nối',
        danger: true
      });
      if (!ok) return;
      clearConnectionConfig();
      state.data = cloneDefaultData();
      renderAll();
      renderLockScreen('Đã xóa cấu hình kết nối trên máy này.');
      showToast('Đã xóa cấu hình kết nối trên thiết bị này.', 'success');
    });

    $('btnAddMember').addEventListener('click', () => openMemberModal(null));

    $('settingsMemberList').addEventListener('click', async (e) => {
      const editBtn = e.target.closest('[data-edit-member]');
      if (editBtn) {
        const m = getMemberById(editBtn.dataset.editMember);
        if (m) openMemberModal(m);
        return;
      }
      const delBtn = e.target.closest('[data-del-member]');
      if (delBtn) {
        const targetId = delBtn.dataset.delMember;
        const targetMem = getMemberById(targetId);
        const ok = await showConfirmModal({
          title: 'Xóa thành viên?',
          message:
            'Xóa "' +
            (targetMem ? targetMem.name : 'thành viên này') +
            '" khỏi danh sách? Các giao dịch cũ vẫn được giữ nguyên.',
          confirmText: 'Xóa',
          danger: true
        });
        if (!ok) return;

        const snapshot = (state.data.members || []).slice();
        state.data.members = snapshot.filter((m) => m.id !== targetId);
        ensureValidEntrySelections();
        saveCachedData();
        renderAll();
        showToast('Đã xóa thành viên.', 'success');

        enqueueBackgroundWrite(
          async () => {
            await apiCall('deleteMember', { id: resolveServerId(targetId) });
          },
          () => {
            restoreListItem('members', snapshot, targetId);
            ensureValidEntrySelections();
          }
        );
      }
    });

    $('settingsCatTypeTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-settings-cat-type]');
      if (!btn) return;
      state.settings.catType = btn.dataset.settingsCatType;
      renderSettingsCategories();
    });

    $('btnAddPayItem').addEventListener('click', () => openChannelModal(null));

    $('btnAddCategory').addEventListener('click', () => openCategoryModal(null, state.settings.catType));
    $('btnExportBackup').addEventListener('click', exportLocalBackup);

    $('settingsCategoryList').addEventListener('click', async (e) => {
      const editBtn = e.target.closest('[data-edit-cat]');
      if (editBtn) {
        const cat = getCategoryById(editBtn.dataset.editCat);
        if (cat) openCategoryModal(cat);
        return;
      }
      const delBtn = e.target.closest('[data-del-cat]');
      if (delBtn) {
        const catId = delBtn.dataset.delCat;
        const catObj = getCategoryById(catId);
        const ok = await showConfirmModal({
          title: 'Xóa danh mục?',
          message: 'Xóa danh mục "' + (catObj ? catObj.name : '') + '"? Các giao dịch cũ vẫn được giữ nguyên.',
          confirmText: 'Xóa',
          danger: true
        });
        if (!ok) return;

        const snapshot = state.data.categories.slice();
        state.data.categories = snapshot.filter((c) => c.id !== catId);
        saveCachedData();
        renderAll();
        showToast('Đã xóa danh mục.', 'success');

        enqueueBackgroundWrite(
          async () => {
            await apiCall('deleteCategory', { id: resolveServerId(catId) });
          },
          () => {
            restoreListItem('categories', snapshot, catId);
          }
        );
      }
    });

    $('settingsChannelList').addEventListener('click', async (e) => {
      const editBtn = e.target.closest('[data-edit-ch]');
      if (editBtn) {
        const ch = getChannelById(editBtn.dataset.editCh);
        if (ch) openChannelModal(ch);
        return;
      }
      const delBtn = e.target.closest('[data-del-ch]');
      if (delBtn) {
        const chId = delBtn.dataset.delCh;
        const chObj = getChannelById(chId);
        const unpaid = computeChannelUnpaidDebt(chId);
        if (unpaid > 0) {
          showToast('Còn nợ ' + formatVnd(unpaid) + ' chưa trả. Hãy trả hết hoặc xóa các khoản đó trước.', 'error');
          return;
        }
        const ok = await showConfirmModal({
          title: 'Xóa phương thức thanh toán?',
          message: 'Xóa phương thức "' + (chObj ? chObj.name : '') + '"? Các giao dịch cũ vẫn được giữ nguyên.',
          confirmText: 'Xóa',
          danger: true
        });
        if (!ok) return;

        const snapChannels = state.data.channels.slice();
        const snapMethods = state.data.paymentMethods.slice();
        const orphanMethods = snapMethods.filter((m) => m.channelId === chId);
        state.data.channels = snapChannels.filter((c) => c.id !== chId);
        state.data.paymentMethods = snapMethods.filter((m) => m.channelId !== chId);
        ensureValidEntrySelections();
        saveCachedData();
        renderAll();
        showToast('Đã xóa phương thức thanh toán.', 'success');

        enqueueBackgroundWrite(
          async () => {
            const realChId = resolveServerId(chId);
            const res = await apiCall('deleteChannel', { id: realChId });
            if (!res || !Array.isArray(res.deletedMethodIds)) {
              for (const om of orphanMethods) {
                try {
                  await apiCall('deletePaymentMethod', { id: resolveServerId(om.id) });
                } catch (_) {
                  // ignore
                }
              }
            }
          },
          () => {
            restoreListItem('channels', snapChannels, chId);
            orphanMethods.forEach((m) => restoreListItem('paymentMethods', snapMethods, m.id));
            ensureValidEntrySelections();
          }
        );
      }
    });
  }

  // ==================== SERVICE WORKER & INIT ====================
  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {
          // Ignore registration errors on file:// or unsupported origins
        });
      });
    }
  }

  function init() {
    // Clean up any legacy persistently stored PIN so app always locks on open
    localStorage.removeItem(STORAGE_KEYS.LEGACY_API_PIN);
    const importedFromLink = consumeUrlParamApiLink();
    applyAppAppearance(getSavedAppColor(), getSavedDarkMode(), false);
    applyDashboardLayout();

    loadCachedData();
    $('txDate').value = getTodayStr();
    $('txOldDebtDueMonth').value = getCurrentMonthStr();
    $('calcDate').value = getTodayStr();

    ensureValidEntrySelections();
    bindEvents();
    applyMethodDefaults(state.entry.methodId);
    renderAll();
    registerServiceWorker();

    // Always greet & show lock screen (auto-connects Firebase only if user already signed in previously & has config)
    const savedMode = getSavedBackendMode();
    let redirectPending = false;
    let savedRedirectInvite = '';
    try {
      redirectPending = sessionStorage.getItem('ct_fb_redirect_pending') === '1';
      savedRedirectInvite = (sessionStorage.getItem('ct_fb_pending_invite') || '').trim().toUpperCase();
    } catch (_) {
      // ignore
    }

    state.backendMode = redirectPending ? 'firebase' : savedMode;
    renderLockScreen(
      importedFromLink
        ? 'Đã nhận liên kết Google Sheets — chỉ cần nhập mã PIN để mở khóa!'
        : state.pendingFbInvite
          ? 'Đã nhận mã mời sổ dùng chung (' + state.pendingFbInvite + ') — bấm Đăng nhập Google để vào ngay!'
          : ''
    );
    if (redirectPending) {
      setLockBackendMode('firebase');
      const btn = $('btnFbGoogleSignIn');
      if (btn) {
        btn.disabled = true;
        btn.querySelector('span').textContent = 'Đang hoàn tất đăng nhập Google...';
      }
    }

    // Auto-unlock Data cá nhân (Google Sheets) if user checked "Lưu đăng nhập trên thiết bị này"
    const rememberedSheetsUrl = getSavedApiUrl();
    const rememberedSheetsPin = getSavedSheetsPin();
    if (
      !redirectPending &&
      !importedFromLink &&
      !state.pendingFbInvite &&
      savedMode === 'sheets' &&
      rememberedSheetsUrl &&
      rememberedSheetsPin
    ) {
      saveConnectionConfig(rememberedSheetsUrl, rememberedSheetsPin);
      ensureValidEntrySelections();
      renderAll();
      unlockAppUI();
      setSyncBadge('loading', 'Đang đồng bộ nền...');
      syncFromServer(true);
    }

    if (getFirebaseConfig()) {
      (async () => {
        const btn = $('btnFbGoogleSignIn');
        if (savedMode === 'firebase' && !redirectPending && btn) {
          btn.disabled = true;
          btn.querySelector('span').textContent = 'Đang khôi phục phiên Google...';
        }
        try {
          const adapter = await prewarmFirebase();
          if (!adapter) return;
          if (redirectPending || savedMode === 'firebase') {
            const redirectUser = await adapter.consumeRedirectResult();
            const existingUser = redirectUser || (await adapter.waitForAuthUser());
            if (existingUser && !state.unlocked) {
              try {
                sessionStorage.removeItem('ct_fb_redirect_pending');
                sessionStorage.removeItem('ct_fb_pending_invite');
              } catch (_) {
                // ignore
              }
              await finishFirebaseUnlock(savedRedirectInvite || state.pendingFbInvite);
              if (btn) btn.disabled = false;
              updateFbLockSessionUI();
              if (redirectPending) {
                showToast('Đã đăng nhập Google & kết nối Cloud Data!', 'success');
              }
              return;
            }
          } else {
            await adapter.waitForAuthUser();
          }
          if (redirectPending) {
            try {
              sessionStorage.removeItem('ct_fb_redirect_pending');
            } catch (_) {
              // ignore
            }
            if (btn) btn.disabled = false;
            updateFbLockSessionUI();
            showFbLockError(
              'Trình duyệt đang chặn lưu phiên đăng nhập chuyển hướng (third-party cookies). Hãy bấm Đăng nhập bằng Google lại hoặc mở app trực tiếp trên Chrome / Safari.'
            );
          } else {
            if (btn) btn.disabled = false;
            updateFbLockSessionUI();
          }
        } catch (err) {
          if (btn) btn.disabled = false;
          updateFbLockSessionUI();
          if (redirectPending) {
            try {
              sessionStorage.removeItem('ct_fb_redirect_pending');
            } catch (_) {
              // ignore
            }
            showFbLockError(err && err.message ? err.message : 'Đăng nhập Google thất bại.');
          }
        }
      })();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
