# CONTEXT — chi-tieu-pwa

Ung dung web dang PWA (HTML + CSS + Vanilla JS thuan) ket noi Google Sheets lam database qua Google Apps Script (`Code.gs`). Quan ly chi tieu chung cho Chong & Vo, toi uu man hinh doc cho iPhone (Safari) va Android (Chrome), tien VND khong lam tron.

## 1. Cau truc file
- `index.html`, `styles.css`, `app.js`, `manifest.json`, `sw.js`, `Code.gs`, `./icons/` (duong dan tuong doi `./`).
- `sw.js` chi cache app shell tinh, KHONG cache `script.google.com`.

## 2. Schema Google Sheets (5 tab, tu tao neu thieu)
1. `Transactions`: `id, date, type, amount, owner, toOwner, categoryId, methodId, channel, installments, monthlyRate, firstBillMonth, lastBillMonth, monthlyPayment, note, billMonthRef, createdAt`
2. `Categories`: `id, name, type, active` (`income` | `expense`) — khoi tao trong.
3. `Channels`: `id, name, kind, owner, creditLimit, cutoffDay, dueMonthOffset, defaultRate1m, defaultRateMulti` (`cash` | `spaylater` | `credit_card`) — chi 3 kenh co ban.
4. `PaymentMethods`: `id, label, channelId, installments, rateMode, customRate` (`default` | `zero` | `custom`) — chi 3 nut goc (`TM / CK`, `SPay 1T`, `The 1T`).
5. `Config`: `key, value` (`initBalanceHusband`, `initBalanceWife`, `displayCurrency`, `updatedAt`).

## 3. API & Bao mat (`Code.gs`)
- `APP_PIN` doc tu `PropertiesService.getScriptProperties().getProperty('APP_PIN')`. Khong hardcode PIN/URL `/exec` trong frontend.
- POST `Content-Type: text/plain;charset=utf-8`, body JSON `{ pin, action, payload }`. Dung `LockService.getScriptLock().waitLock(10000)` khi ghi/sua/xoa.
- Ngay luu chuoi `YYYY-MM-DD`, ky sao ke luu `YYYY-MM`, tra JSON `{ ok, data, error }`.

## 4. Nghiep vu & 4 tab
- 4 loai `type`: `income`, `expense`, `transfer` (chuyen giua Chong <-> Vo khong tinh Thu/Chi), `bill_pay` (tra no the/SPay khong tinh trung Chi).
- Tong chi thang = chi tien mat theo ngay + ky sao ke tra sau den han trong thang (khong tinh o thang mua). Bieu do theo ngay/thu van theo ngay mua.
- Ky sao ke truoc thang nhap giao dich (`createdAt`) coi nhu da tra, khong tru tien mat.
- SPay/The: `day <= cutoffDay` -> `thang mua + dueMonthOffset`; `day > cutoffDay` -> `+1`. `monthlyPayment = Math.round(amount / installments + amount * monthlyRate)`.
- Du no cu: cho phep lui ngay ve dau thang truoc ky den han va khoa lai `0%`.
- 4 tab: `Nhap` (o tien lon + 3 nut Thu/Chi/Chuyen nhau), `Tong quan`, `Tra sau` (lich 12 thang + may tinh lai gop), `Setting`.
