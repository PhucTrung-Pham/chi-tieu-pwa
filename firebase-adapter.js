/**
 * Chi tiêu Pupi — Firebase Backend Adapter (ES Module, loaded on demand)
 * Uses Firebase v11 Modular SDK via Google gstatic CDN (no bundler required).
 */

const FB_CDN = 'https://www.gstatic.com/firebasejs/11.0.2';

const DEFAULT_CHANNELS = [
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
];

const DEFAULT_METHODS = [
  { id: 'pm_cash', label: 'TM / CK', channelId: 'ch_cash', installments: 1, rateMode: 'zero', customRate: 0 },
  { id: 'pm_spay_1m', label: 'SPay 1T', channelId: 'ch_spay', installments: 1, rateMode: 'default', customRate: 0 },
  { id: 'pm_card_1m', label: 'Thẻ 1T', channelId: 'ch_card', installments: 1, rateMode: 'default', customRate: 0 }
];

const DEFAULT_CATEGORIES = [
  { id: 'cat_exp_food', name: 'Ăn uống', type: 'expense', active: true, color: '#dc2626' },
  { id: 'cat_exp_grocery', name: 'Đi chợ / Siêu thị', type: 'expense', active: true, color: '#ea580c' },
  { id: 'cat_exp_bills', name: 'Điện nước / Internet', type: 'expense', active: true, color: '#d97706' },
  { id: 'cat_exp_housing', name: 'Nhà cửa / Sinh hoạt', type: 'expense', active: true, color: '#0f766e' },
  { id: 'cat_exp_transport', name: 'Xăng xe / Đi lại', type: 'expense', active: true, color: '#2563eb' },
  { id: 'cat_exp_shopping', name: 'Mua sắm', type: 'expense', active: true, color: '#db2777' },
  { id: 'cat_exp_health', name: 'Sức khỏe / Thuốc men', type: 'expense', active: true, color: '#0891b2' },
  { id: 'cat_exp_entertain', name: 'Giải trí / Hẹn hò', type: 'expense', active: true, color: '#7c3aed' },
  { id: 'cat_exp_other', name: 'Chi khác', type: 'expense', active: true, color: '#64748b' },
  { id: 'cat_inc_salary', name: 'Lương', type: 'income', active: true, color: '#059669' },
  { id: 'cat_inc_bonus', name: 'Thưởng', type: 'income', active: true, color: '#0f766e' },
  { id: 'cat_inc_other', name: 'Thu khác', type: 'income', active: true, color: '#64748b' }
];

let sdk = null;
let appInstance = null;
let auth = null;
let db = null;
let activeBookId = '';
let activeInviteCode = '';
let activeOwnerUid = '';
let realtimeUnsubs = [];

async function loadSdk() {
  if (sdk) return sdk;
  const [appMod, authMod, fsMod] = await Promise.all([
    import(`${FB_CDN}/firebase-app.js`),
    import(`${FB_CDN}/firebase-auth.js`),
    import(`${FB_CDN}/firebase-firestore.js`)
  ]);
  sdk = { ...appMod, ...authMod, ...fsMod };
  return sdk;
}

function genId(prefix) {
  return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
}

function genInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  for (let i = 0; i < 8; i++) {
    out += chars[bytes[i] % chars.length];
  }
  return out;
}

function addMonthsYM(ymStr, offset) {
  const p = ymStr.split('-');
  const y = Number(p[0]);
  const m = Number(p[1]) - 1;
  const total = y * 12 + m + Number(offset || 0);
  const ny = Math.floor(total / 12);
  const nm = ((total % 12) + 12) % 12 + 1;
  return ny + '-' + (nm < 10 ? '0' + nm : String(nm));
}

function calcSchedule(dateStr, amount, installments, monthlyRate, chObj) {
  if (!chObj || chObj.kind === 'cash') {
    return { installments: 1, monthlyRate: 0, firstBillMonth: '', lastBillMonth: '', monthlyPayment: 0 };
  }
  const p = dateStr.split('-');
  const baseYM = p[0] + '-' + p[1];
  const day = Number(p[2]);
  const cutoff = Number(chObj.cutoffDay) || 1;
  const offset = Number(chObj.dueMonthOffset) || 0;
  const firstBillMonth = addMonthsYM(baseYM, day <= cutoff ? offset : offset + 1);
  const inst = Math.max(1, Math.round(Number(installments) || 1));
  const rate = Math.max(0, Number(monthlyRate) || 0);
  return {
    installments: inst,
    monthlyRate: rate,
    firstBillMonth,
    lastBillMonth: addMonthsYM(firstBillMonth, inst - 1),
    monthlyPayment: Math.round(amount / inst + amount * rate)
  };
}

export async function initFirebase(configObj, options) {
  if (!configObj || !configObj.apiKey || !configObj.projectId) {
    throw new Error('Cấu hình Firebase thiếu apiKey hoặc projectId.');
  }
  const s = await loadSdk();
  const existing = s.getApps();
  if (existing.length > 0) {
    const prev = existing[0];
    if (prev.options.projectId === configObj.projectId && prev.options.apiKey === configObj.apiKey) {
      appInstance = prev;
    } else {
      await s.deleteApp(prev);
      appInstance = s.initializeApp(configObj);
    }
  } else {
    appInstance = s.initializeApp(configObj);
  }
  auth = s.getAuth(appInstance);
  const remember = !options || options.rememberLogin !== false;
  await setAuthRemember(remember);
  if (!db) {
    try {
      db = s.initializeFirestore(appInstance, {
        localCache: s.persistentLocalCache({
          tabManager: s.persistentMultipleTabManager()
        })
      });
    } catch (_) {
      db = s.getFirestore(appInstance);
    }
  }
  return { auth, db };
}

export async function setAuthRemember(remember) {
  if (!auth) return;
  const s = await loadSdk();
  try {
    await s.setPersistence(auth, remember ? s.browserLocalPersistence : s.browserSessionPersistence);
  } catch (_) {
    // Fallback gracefully if browser restricts persistent storage
  }
}

export function getCurrentUserSummary() {
  const user = auth ? auth.currentUser : null;
  if (!user) return null;
  return {
    uid: user.uid,
    email: user.email || '',
    displayName: user.displayName || ''
  };
}

export async function waitForAuthUser() {
  if (!auth) return null;
  const s = await loadSdk();
  return new Promise((resolve) => {
    const unsub = s.onAuthStateChanged(auth, (user) => {
      unsub();
      resolve(user || null);
    });
  });
}

export function formatFirebaseError(err) {
  const code = err && err.code ? String(err.code) : '';
  if (code === 'auth/popup-closed-by-user') {
    return 'Bạn đã đóng cửa sổ đăng nhập Google trước khi hoàn tất.';
  }
  if (code === 'auth/cancelled-popup-request') {
    return 'Đang có cửa sổ đăng nhập khác mở. Vui lòng thử lại.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Trình duyệt đang chặn cửa sổ bật lên (popup). Đang chuyển sang đăng nhập trực tiếp...';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Tên miền này chưa được cấp phép trong Firebase Auth (Authorized domains).';
  }
  if (code === 'auth/network-request-failed') {
    return 'Không có kết nối mạng tới máy chủ Google. Vui lòng kiểm tra kết nối.';
  }
  if (code === 'auth/operation-not-supported-in-this-environment') {
    return 'Trình duyệt này không hỗ trợ cửa sổ bật lên — vui lòng mở bằng Chrome hoặc Safari.';
  }
  if (code === 'permission-denied') {
    return 'Không đủ quyền truy cập dữ liệu sổ này trên Firestore.';
  }
  return (err && err.message) || 'Đăng nhập Google thất bại.';
}

export async function consumeRedirectResult() {
  if (!auth) return null;
  const s = await loadSdk();
  try {
    const res = await s.getRedirectResult(auth);
    return res && res.user ? res.user : null;
  } catch (err) {
    throw new Error(formatFirebaseError(err));
  }
}

export function signInWithGoogle(options) {
  const preferRedirect = Boolean(options && options.preferRedirect);

  const runWithSdk = (s) => {
    const provider = new s.GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    if (preferRedirect) {
      return s.signInWithRedirect(auth, provider).then(() => ({ user: null, redirecting: true }));
    }
    return s
      .signInWithPopup(auth, provider)
      .then((cred) => ({ user: cred.user, redirecting: false }))
      .catch((err) => {
        const code = err && err.code ? String(err.code) : '';
        if (
          code === 'auth/popup-blocked' ||
          code === 'auth/operation-not-supported-in-this-environment' ||
          code === 'auth/web-storage-unsupported'
        ) {
          return s.signInWithRedirect(auth, provider).then(() => ({ user: null, redirecting: true }));
        }
        throw new Error(formatFirebaseError(err));
      });
  };

  // Run synchronously on the user's click gesture whenever SDK is already pre-warmed
  if (sdk && auth) {
    return runWithSdk(sdk);
  }
  return loadSdk().then((s) => runWithSdk(s));
}

export async function signOutFirebase() {
  stopRealtime();
  activeBookId = '';
  activeInviteCode = '';
  activeOwnerUid = '';
  if (auth) {
    const s = await loadSdk();
    await s.signOut(auth);
  }
}

export function getActiveSessionInfo() {
  const user = auth ? auth.currentUser : null;
  return {
    email: user ? user.email || '' : '',
    displayName: user ? user.displayName || '' : '',
    uid: user ? user.uid : '',
    bookId: activeBookId,
    inviteCode: activeInviteCode,
    isOwner: Boolean(user && activeOwnerUid && user.uid === activeOwnerUid)
  };
}

export async function ensureUserBook(preferredBookId, inviteCodeToJoin) {
  const s = await loadSdk();
  const user = auth && auth.currentUser;
  if (!user) throw new Error('Chưa đăng nhập tài khoản Google.');

  // 1. If user opened an invite link / entered invite code, join that shared book first
  if (inviteCodeToJoin) {
    await joinBookByInviteCode(inviteCodeToJoin);
    return activeBookId;
  }

  // 2. If preferredBookId exists and user is still a member, reuse it
  if (preferredBookId) {
    try {
      const snap = await s.getDoc(s.doc(db, 'books', preferredBookId));
      if (snap.exists() && Array.isArray(snap.data().memberUids) && snap.data().memberUids.includes(user.uid)) {
        activeBookId = snap.id;
        activeInviteCode = snap.data().inviteCode || '';
        activeOwnerUid = snap.data().ownerUid || '';
        return activeBookId;
      }
    } catch (_) {
      // Fall through to query user's books
    }
  }

  // 3. Find any existing book where user is a member
  const q = s.query(s.collection(db, 'books'), s.where('memberUids', 'array-contains', user.uid));
  const listSnap = await s.getDocs(q);
  if (!listSnap.empty) {
    const first = listSnap.docs[0];
    activeBookId = first.id;
    activeInviteCode = first.data().inviteCode || '';
    activeOwnerUid = first.data().ownerUid || '';
    return activeBookId;
  }

  // 4. First-time user: create parent book doc FIRST so Firestore Security Rules
  //    get(/books/{bookId}).data.memberUids succeeds for all subcollection seed writes!
  const newBookId = genId('book');
  const code = genInviteCode();
  const nowStr = new Date().toISOString().slice(0, 19);
  const firstMemberName = (user.displayName || user.email || 'Tôi').split('@')[0].slice(0, 40);

  await s.setDoc(s.doc(db, 'books', newBookId), {
    ownerUid: user.uid,
    memberUids: [user.uid],
    inviteCode: code,
    config: {
      initBalanceHusband: 0,
      initBalanceWife: 0,
      displayCurrency: 'VND',
      fixedMonthlyIncome: 0,
      fixedMonthlyExpense: 0,
      budgetWarnPct: 80,
      updatedAt: nowStr
    },
    createdAt: nowStr,
    updatedAt: nowStr
  });

  const batch = s.writeBatch(db);
  batch.set(s.doc(db, 'invites', code), {
    bookId: newBookId,
    ownerUid: user.uid,
    createdAt: nowStr
  });

  for (const ch of DEFAULT_CHANNELS) {
    batch.set(s.doc(db, 'books', newBookId, 'channels', ch.id), ch);
  }
  for (const pm of DEFAULT_METHODS) {
    batch.set(s.doc(db, 'books', newBookId, 'paymentMethods', pm.id), pm);
  }
  for (const cat of DEFAULT_CATEGORIES) {
    batch.set(s.doc(db, 'books', newBookId, 'categories', cat.id), cat);
  }
  const firstMemId = genId('mem');
  batch.set(s.doc(db, 'books', newBookId, 'members', firstMemId), {
    id: firstMemId,
    name: firstMemberName,
    initBalance: 0,
    active: true,
    color: '#1e3a5f'
  });

  await batch.commit();
  activeBookId = newBookId;
  activeInviteCode = code;
  activeOwnerUid = user.uid;
  return activeBookId;
}

export async function joinBookByInviteCode(rawCode) {
  const s = await loadSdk();
  const user = auth && auth.currentUser;
  if (!user) throw new Error('Vui lòng đăng nhập Google trước.');
  const code = String(rawCode || '').trim().toUpperCase();
  if (!code || code.length < 4) throw new Error('Mã mời không hợp lệ.');

  const invSnap = await s.getDoc(s.doc(db, 'invites', code));
  if (!invSnap.exists()) {
    throw new Error('Không tìm thấy mã mời "' + code + '". Kiểm tra lại mã từ chủ sổ.');
  }

  const targetBookId = invSnap.data().bookId;
  const bookRef = s.doc(db, 'books', targetBookId);

  // Rules only let members read the book, so a successful read means already joined.
  // Joining twice is rejected by the rules, so skip it.
  let bookSnap = null;
  try {
    bookSnap = await s.getDoc(bookRef);
  } catch (err) {
    if (!err || err.code !== 'permission-denied') throw err;
  }
  const alreadyMember =
    bookSnap && bookSnap.exists() && (bookSnap.data().memberUids || []).includes(user.uid);
  if (!alreadyMember) {
    await s.updateDoc(bookRef, {
      memberUids: s.arrayUnion(user.uid),
      lastJoinCode: code,
      updatedAt: new Date().toISOString().slice(0, 19)
    });
    bookSnap = await s.getDoc(bookRef);
  }

  activeBookId = targetBookId;
  activeInviteCode = bookSnap.exists() ? bookSnap.data().inviteCode || code : code;
  activeOwnerUid = bookSnap.exists() ? bookSnap.data().ownerUid || '' : '';
  return activeBookId;
}

export async function disableInviteCode() {
  const s = await loadSdk();
  const user = auth && auth.currentUser;
  if (!user || !activeBookId) throw new Error('Chưa kết nối sổ Firebase.');

  const oldCode = activeInviteCode;
  const nowStr = new Date().toISOString().slice(0, 19);
  const batch = s.writeBatch(db);
  if (oldCode) {
    batch.delete(s.doc(db, 'invites', oldCode));
  }
  batch.update(s.doc(db, 'books', activeBookId), {
    inviteCode: '',
    updatedAt: nowStr
  });
  await batch.commit();
  activeInviteCode = '';
  return '';
}

export async function regenerateInviteCode() {
  const s = await loadSdk();
  const user = auth && auth.currentUser;
  if (!user || !activeBookId) throw new Error('Chưa kết nối sổ Firebase.');

  const oldCode = activeInviteCode;
  const newCode = genInviteCode();
  const nowStr = new Date().toISOString().slice(0, 19);

  const batch = s.writeBatch(db);
  if (oldCode) {
    batch.delete(s.doc(db, 'invites', oldCode));
  }
  batch.set(s.doc(db, 'invites', newCode), {
    bookId: activeBookId,
    ownerUid: user.uid,
    createdAt: nowStr
  });
  batch.update(s.doc(db, 'books', activeBookId), {
    inviteCode: newCode,
    updatedAt: nowStr
  });
  await batch.commit();
  activeInviteCode = newCode;
  return newCode;
}

export function stopRealtime() {
  while (realtimeUnsubs.length) {
    const fn = realtimeUnsubs.pop();
    try {
      fn();
    } catch (_) {
      // ignore
    }
  }
}

export async function subscribeRealtime(onSnapshotUpdate) {
  stopRealtime();
  if (!db || !activeBookId) return;
  const s = await loadSdk();

  const live = {
    transactions: [],
    categories: [],
    channels: [],
    paymentMethods: [],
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

  let readyCount = 0;
  let timer = null;
  const scheduleEmit = () => {
    if (readyCount < 9) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      onSnapshotUpdate({
        transactions: live.transactions.slice(),
        categories: live.categories.slice(),
        channels: live.channels.slice(),
        paymentMethods: live.paymentMethods.slice(),
        members: live.members.slice(),
        jars: live.jars.slice(),
        loans: live.loans.slice(),
        fixedCosts: live.fixedCosts.slice(),
        config: { ...live.config }
      });
    }, 60);
  };

  let bookReady = false;
  realtimeUnsubs.push(
    s.onSnapshot(
      s.doc(db, 'books', activeBookId),
      (snap) => {
        if (snap.exists()) {
          const d = snap.data();
          activeInviteCode = d.inviteCode || activeInviteCode;
          activeOwnerUid = d.ownerUid || activeOwnerUid;
          if (d.config) live.config = { ...live.config, ...d.config };
        }
        if (!bookReady) {
          bookReady = true;
          readyCount++;
        }
        scheduleEmit();
      },
      () => {
        // Ignore transient permission errors during sign-out / lock / book switch
      }
    )
  );

  const subCols = ['transactions', 'categories', 'channels', 'paymentMethods', 'members', 'jars', 'loans', 'fixedCosts'];
  for (const colName of subCols) {
    let colReady = false;
    realtimeUnsubs.push(
      s.onSnapshot(
        s.collection(db, 'books', activeBookId, colName),
        (snap) => {
          live[colName] = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
          if (!colReady) {
            colReady = true;
            readyCount++;
          }
          scheduleEmit();
        },
        () => {
          // Graceful fallback if new rules haven't propagated yet
          if (!colReady) {
            colReady = true;
            readyCount++;
          }
          scheduleEmit();
        }
      )
    );
  }
}

async function readSubcollection(colName) {
  const s = await loadSdk();
  const snap = await s.getDocs(s.collection(db, 'books', activeBookId, colName));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function dispatchAction(action, payload) {
  const s = await loadSdk();
  if (!db || !activeBookId) throw new Error('Chưa kết nối sổ Firebase.');
  const p = payload || {};
  // Local time, not UTC: early on the 1st, UTC is still in the previous month
  const now = new Date();
  const nowStr = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 19);

  if (action === 'bootstrap') {
    const safeRead = (col) => readSubcollection(col).catch(() => []);
    const [bookSnap, transactions, categories, channels, paymentMethods, members, jars, loans, fixedCosts] =
      await Promise.all([
        s.getDoc(s.doc(db, 'books', activeBookId)),
        readSubcollection('transactions'),
        readSubcollection('categories'),
        readSubcollection('channels'),
        readSubcollection('paymentMethods'),
        readSubcollection('members'),
        safeRead('jars'),
        safeRead('loans'),
        safeRead('fixedCosts')
      ]);
    const bookData = bookSnap.exists() ? bookSnap.data() : {};
    activeInviteCode = bookData.inviteCode || activeInviteCode;
    activeOwnerUid = bookData.ownerUid || activeOwnerUid;
    return {
      transactions,
      categories,
      channels,
      paymentMethods,
      members,
      jars,
      loans,
      fixedCosts,
      config: bookData.config || {
        initBalanceHusband: 0,
        initBalanceWife: 0,
        displayCurrency: 'VND',
        fixedMonthlyIncome: 0,
        fixedMonthlyExpense: 0,
        budgetWarnPct: 80,
        updatedAt: ''
      },
      serverTime: nowStr
    };
  }

  if (action === 'addTransaction' || action === 'updateTransaction') {
    const id = action === 'updateTransaction' && p.id ? String(p.id) : genId('tx');
    const amount = Math.round(Number(p.amount) || 0);
    let chObj = null;
    if (p.channel) {
      const chSnap = await s.getDoc(s.doc(db, 'books', activeBookId, 'channels', String(p.channel)));
      if (chSnap.exists()) chObj = { id: chSnap.id, ...chSnap.data() };
    }
    const sched =
      p.type === 'expense' && chObj && chObj.kind !== 'cash'
        ? calcSchedule(p.date, amount, p.installments, p.monthlyRate, chObj)
        : { installments: 1, monthlyRate: 0, firstBillMonth: '', lastBillMonth: '', monthlyPayment: 0 };

    const record = {
      id,
      date: String(p.date || ''),
      type: String(p.type || 'expense'),
      amount,
      owner: String(p.owner || ''),
      toOwner: p.type === 'transfer' ? String(p.toOwner || '') : '',
      categoryId: p.type === 'income' || p.type === 'expense' ? String(p.categoryId || '') : '',
      methodId: p.type === 'expense' ? String(p.methodId || '') : '',
      channel: String(p.channel || ''),
      installments: sched.installments,
      monthlyRate: sched.monthlyRate,
      firstBillMonth: sched.firstBillMonth,
      lastBillMonth: sched.lastBillMonth,
      monthlyPayment: sched.monthlyPayment,
      note: String(p.note || '').trim().slice(0, 300),
      billMonthRef: p.type === 'bill_pay' ? String(p.billMonthRef || '') : '',
      createdAt: p.createdAt || nowStr
    };
    await s.setDoc(s.doc(db, 'books', activeBookId, 'transactions', id), record);
    return { transaction: record };
  }

  if (action === 'deleteTransaction') {
    await s.deleteDoc(s.doc(db, 'books', activeBookId, 'transactions', String(p.id)));
    return { id: String(p.id) };
  }

  if (action === 'saveMember') {
    const id = p.id ? String(p.id) : genId('mem');
    const record = {
      id,
      name: String(p.name || '').trim().slice(0, 60),
      initBalance: Math.round(Number(p.initBalance) || 0),
      active: p.active === undefined ? true : Boolean(p.active),
      color: /^#[0-9a-fA-F]{6}$/.test(String(p.color || '')) ? String(p.color).toLowerCase() : ''
    };
    await s.setDoc(s.doc(db, 'books', activeBookId, 'members', id), record);
    return { member: record };
  }

  if (action === 'deleteMember') {
    await s.deleteDoc(s.doc(db, 'books', activeBookId, 'members', String(p.id)));
    return { id: String(p.id) };
  }

  if (action === 'saveCategory') {
    const id = p.id ? String(p.id) : genId('cat');
    const record = {
      id,
      name: String(p.name || '').trim().slice(0, 80),
      type: p.type === 'income' ? 'income' : 'expense',
      active: p.active === undefined ? true : Boolean(p.active),
      color: /^#[0-9a-fA-F]{6}$/.test(String(p.color || '')) ? String(p.color).toLowerCase() : ''
    };
    await s.setDoc(s.doc(db, 'books', activeBookId, 'categories', id), record);
    return { category: record };
  }

  if (action === 'deleteCategory') {
    await s.deleteDoc(s.doc(db, 'books', activeBookId, 'categories', String(p.id)));
    return { id: String(p.id) };
  }

  if (action === 'saveChannel') {
    const isNew = !p.id;
    const id = isNew ? genId('ch') : String(p.id);
    const isCash = p.kind === 'cash';
    const record = {
      id,
      name: String(p.name || '').trim().slice(0, 80),
      kind: String(p.kind || 'cash'),
      owner: String(p.owner || 'shared'),
      creditLimit: isCash ? 0 : Math.max(0, Math.round(Number(p.creditLimit) || 0)),
      cutoffDay: isCash ? 0 : Math.min(31, Math.max(1, Math.round(Number(p.cutoffDay) || 1))),
      dueMonthOffset: isCash ? 0 : Math.min(3, Math.max(0, Math.round(Number(p.dueMonthOffset) || 0))),
      defaultRate1m: isCash ? 0 : Math.max(0, Number(p.defaultRate1m) || 0),
      defaultRateMulti: isCash ? 0 : Math.max(0, Number(p.defaultRateMulti) || 0)
    };
    await s.setDoc(s.doc(db, 'books', activeBookId, 'channels', id), record);
    let createdMethod = null;
    if (isNew) {
      createdMethod = {
        id: genId('pm'),
        label: record.name.slice(0, 60),
        channelId: id,
        installments: 1,
        rateMode: isCash ? 'zero' : 'default',
        customRate: 0
      };
      await s.setDoc(s.doc(db, 'books', activeBookId, 'paymentMethods', createdMethod.id), createdMethod);
    }
    return { channel: record, createdMethod };
  }

  if (action === 'deleteChannel') {
    const id = String(p.id);
    await s.deleteDoc(s.doc(db, 'books', activeBookId, 'channels', id));
    const methods = await readSubcollection('paymentMethods');
    const deletedMethodIds = [];
    for (const m of methods) {
      if (m.channelId === id) {
        await s.deleteDoc(s.doc(db, 'books', activeBookId, 'paymentMethods', m.id));
        deletedMethodIds.push(m.id);
      }
    }
    return { id, deletedMethodIds };
  }

  if (action === 'savePaymentMethod') {
    const id = p.id ? String(p.id) : genId('pm');
    const record = {
      id,
      label: String(p.label || '').trim().slice(0, 60),
      channelId: String(p.channelId || ''),
      installments: Math.max(1, Math.min(60, Math.round(Number(p.installments) || 1))),
      rateMode: String(p.rateMode || 'default'),
      customRate: p.rateMode === 'custom' ? Math.max(0, Number(p.customRate) || 0) : 0
    };
    await s.setDoc(s.doc(db, 'books', activeBookId, 'paymentMethods', id), record);
    return { paymentMethod: record };
  }

  if (action === 'deletePaymentMethod') {
    await s.deleteDoc(s.doc(db, 'books', activeBookId, 'paymentMethods', String(p.id)));
    return { id: String(p.id) };
  }

  if (action === 'saveJar') {
    const id = p.id ? String(p.id) : genId('jar');
    const record = {
      id,
      name: String(p.name || '').trim().slice(0, 80),
      targetAmount: Math.max(0, Math.round(Number(p.targetAmount) || 0)),
      currentAmount: Math.max(0, Math.round(Number(p.currentAmount) || 0)),
      monthlyPlan: Math.max(0, Math.round(Number(p.monthlyPlan) || 0)),
      targetDate: String(p.targetDate || '').trim().slice(0, 16),
      owner: String(p.owner || 'shared').trim().slice(0, 80),
      color: /^#[0-9a-fA-F]{6}$/.test(String(p.color || '')) ? String(p.color).toLowerCase() : '#0f766e',
      note: String(p.note || '').trim().slice(0, 300),
      createdAt: String(p.createdAt || nowStr).slice(0, 32)
    };
    await s.setDoc(s.doc(db, 'books', activeBookId, 'jars', id), record);
    return { jar: record };
  }

  if (action === 'deleteJar') {
    await s.deleteDoc(s.doc(db, 'books', activeBookId, 'jars', String(p.id)));
    return { id: String(p.id) };
  }

  if (action === 'saveLoan') {
    const id = p.id ? String(p.id) : genId('loan');
    const termMonths = Math.max(1, Math.min(120, Math.round(Number(p.termMonths) || 1)));
    const record = {
      id,
      name: String(p.name || '').trim().slice(0, 80),
      direction: p.direction === 'lend' ? 'lend' : 'borrow',
      counterparty: String(p.counterparty || '').trim().slice(0, 80),
      principal: Math.max(0, Math.round(Number(p.principal) || 0)),
      termMonths,
      monthlyRate: Math.max(0, Math.min(1, Number(p.monthlyRate) || 0)),
      startMonth: String(p.startMonth || nowStr.slice(0, 7)).trim().slice(0, 16),
      dueDay: Math.max(1, Math.min(31, Math.round(Number(p.dueDay) || 15))),
      paidCount: Math.max(0, Math.min(termMonths, Math.round(Number(p.paidCount) || 0))),
      owner: String(p.owner || 'shared').trim().slice(0, 80),
      note: String(p.note || '').trim().slice(0, 300),
      createdAt: String(p.createdAt || nowStr).slice(0, 32)
    };
    await s.setDoc(s.doc(db, 'books', activeBookId, 'loans', id), record);
    return { loan: record };
  }

  if (action === 'deleteLoan') {
    await s.deleteDoc(s.doc(db, 'books', activeBookId, 'loans', String(p.id)));
    return { id: String(p.id) };
  }

  if (action === 'saveFixedCost') {
    const id = p.id ? String(p.id) : genId('fc');
    const record = {
      id,
      name: String(p.name || '').trim().slice(0, 80),
      amount: Math.max(0, Math.round(Number(p.amount) || 0)),
      dueDay: Math.max(1, Math.min(31, Math.round(Number(p.dueDay) || 1))),
      categoryId: String(p.categoryId || '').trim().slice(0, 80),
      owner: String(p.owner || 'shared').trim().slice(0, 80),
      active: p.active === undefined ? true : Boolean(p.active),
      note: String(p.note || '').trim().slice(0, 300)
    };
    await s.setDoc(s.doc(db, 'books', activeBookId, 'fixedCosts', id), record);
    return { fixedCost: record };
  }

  if (action === 'deleteFixedCost') {
    await s.deleteDoc(s.doc(db, 'books', activeBookId, 'fixedCosts', String(p.id)));
    return { id: String(p.id) };
  }

  if (action === 'saveConfig') {
    const bookRef = s.doc(db, 'books', activeBookId);
    const snap = await s.getDoc(bookRef);
    const curCfg = (snap.exists() && snap.data().config) || {};
    const cfg = {
      initBalanceHusband:
        p.initBalanceHusband !== undefined ? Math.round(Number(p.initBalanceHusband) || 0) : curCfg.initBalanceHusband || 0,
      initBalanceWife:
        p.initBalanceWife !== undefined ? Math.round(Number(p.initBalanceWife) || 0) : curCfg.initBalanceWife || 0,
      displayCurrency: String(p.displayCurrency || curCfg.displayCurrency || 'VND'),
      fixedMonthlyIncome:
        p.fixedMonthlyIncome !== undefined ? Math.max(0, Math.round(Number(p.fixedMonthlyIncome) || 0)) : curCfg.fixedMonthlyIncome || 0,
      fixedMonthlyExpense:
        p.fixedMonthlyExpense !== undefined ? Math.max(0, Math.round(Number(p.fixedMonthlyExpense) || 0)) : curCfg.fixedMonthlyExpense || 0,
      budgetWarnPct:
        p.budgetWarnPct !== undefined ? Math.min(100, Math.max(10, Math.round(Number(p.budgetWarnPct) || 80))) : curCfg.budgetWarnPct || 80,
      updatedAt: nowStr
    };
    await s.updateDoc(bookRef, { config: cfg, updatedAt: nowStr });
    return { config: cfg };
  }

  throw new Error('Action không được hỗ trợ ở chế độ Firebase: ' + action);
}
