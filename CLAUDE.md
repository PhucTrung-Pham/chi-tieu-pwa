# CLAUDE.md

Truoc khi doc, sua code hoac tao commit trong repo nay:
1. Doc ky `CONTEXT.md` o thu muc goc va tuan thu dung cau truc 6 file, schema 5 sheet, quy tac nghiep vu va bang mau.
2. Khong them bundler/framework nang (giu HTML + CSS + Vanilla JS thuan) va luon dung duong dan tuong doi `./`.
3. Khi review/sua code, kiem tra 6 diem:
   - CORS Apps Script: POST dung `Content-Type: text/plain;charset=utf-8`, parse `e.postData.contents`, khong PUT/DELETE.
   - Mui gio & ngay chot sao ke: giu chuoi `YYYY-MM-DD` va `YYYY-MM`, khong lech UTC; kiem tra bien `day <= cutoffDay` va `day > cutoffDay`.
   - `transfer` va `bill_pay`: khong cong vao Tong thu/Tong chi; tong so du 2 vo chong khong doi khi `transfer`.
   - Trung lai khi nhap du no cu hoac goi `0%` (`monthlyRate = 0`).
   - XSS khi render `note`, ten danh muc, ten kenh/phuong thuc.
   - Safe-area iPhone (`env(safe-area-inset-bottom)`), `inputmode="numeric"`, `sw.js` khong cache `script.google.com`.
4. Khong commit `APP_PIN`, URL `/exec` that hoac file backup JSON.
