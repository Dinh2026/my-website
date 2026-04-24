# Deploy Notes

## Server Information
- **Framework:** Next.js
- **Port:** Cổng mặc định là `3000` (được cấu hình qua biến môi trường `PORT` nếu cần thiết).
- **Lệnh chạy server:** 
  1. `npm install` (hoặc `npm i`)
  2. `npm run build`
  3. `npm start` (Next.js sẽ tự động lắng nghe port 3000)

## Các biến môi trường (.env) cần cấu hình trên VPS
Tạo một file `.env` trên VPS trong thư mục root của dự án với các biến sau:

```env
ADMIN_EMAIL=Dinhdmo@gmail.com
ADMIN_PASS=Dinh123456789
ADMIN_SECRET=vibe-coding-secret-2026

SEPAY_API_TOKEN=B2KMLHSNSWQC5KW8RHA6A5KY9NDYPSHODY1JJWLM0ZFERTOFPGBLSIKXVDLYCXTA
BANK_ACCOUNT=8878264455
BANK_NAME=BIDV
ACCOUNT_HOLDER=LAI THI LE

RESEND_API_KEY=re_rk7apgLa_MSA5A71rMTSJhCiVJxMunDo8

NEXT_PUBLIC_SITE_URL=http://your-vps-ip:3000  # Cập nhật thành domain thật sau khi trỏ DNS
PORT=3000
```
