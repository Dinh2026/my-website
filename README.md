# AI Funnel - Next.js Website

Dự án landing page bán hàng tự động tích hợp CRM, thanh toán Sepay và email marketing.

## 🚀 Hướng dẫn cài đặt (Local)

1. **Cài đặt dependencies:**
   ```bash
   npm install
   ```

2. **Cấu hình môi trường:**
   Tạo file `.env.local` và điền các thông tin:
   - `SEPAY_API_TOKEN`
   - `BANK_ACCOUNT`, `BANK_NAME`, `ACCOUNT_HOLDER`
   - `RESEND_API_KEY`
   - (Tùy chọn) `TURSO_DATABASE_URL` và `TURSO_AUTH_TOKEN` nếu muốn dùng Turso DB.

3. **Chạy server phát triển:**
   ```bash
   npm run dev
   ```

## 🌐 Hướng dẫn Deploy lên VPS Linux (Docker)

Đây là cách an toàn và nhanh nhất để chạy dự án trên VPS của bạn.

1. **Chuẩn bị trên VPS:**
   - Cài đặt Docker và Docker Compose.
   - Trỏ domain về IP của VPS.

2. **Build Docker Image:**
   ```bash
   docker build -t ai-funnel-web .
   ```

3. **Chạy Container:**
   ```bash
   docker run -d -p 3000:3000 --name ai-funnel \
     -e SEPAY_API_TOKEN=your_token \
     -e RESEND_API_KEY=your_key \
     ai-funnel-web
   ```

4. **Cấu hình Nginx Proxy:**
   Sử dụng Nginx để trỏ domain vào cổng 3000 và cài đặt SSL (Certbot).

## 🛠 Tech Stack
- **Framework:** Next.js 16 + React 19
- **DB:** SQLite (Better-SQLite3) / Turso
- **Email:** Resend
- **Payment:** Sepay
- **Styling:** Tailwind CSS 4
