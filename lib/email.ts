import { Resend } from 'resend';
import * as fs from 'fs';
import * as path from 'path';

// Load API key from resend_config.txt or env
function getResendKey(): string {
  const envKey = process.env.RESEND_API_KEY;
  if (envKey) return envKey;
  try {
    const configPath = path.join(process.cwd(), 'resend_config.txt');
    const content = fs.readFileSync(configPath, 'utf-8').trim();
    return content;
  } catch {
    return '';
  }
}

let _resend: Resend | null = null;
function getResend() {
  if (!_resend) {
    const key = getResendKey();
    _resend = new Resend(key || 're_placeholder');
  }
  return _resend;
}

const FROM_EMAIL = 'Ai Funel <noreply@mail.aifunel.website>';
const PAYMENT_LINK = 'https://vibecoding.io.vn/thanh-toan-khoa-hoc';

/* ─────────────────────────────────────────────
   EMAIL TEMPLATES — BRAND VOICE: Vương Duy Định
   Giọng: thẳng thắn, gần gũi, thực tế, không hoa mỹ
   ───────────────────────────────────────────── */

export function renderEmail1(name: string): { subject: string; html: string } {
  return {
    subject: `Chào ${name} — bạn vừa làm đúng một việc`,
    html: `
<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  body { margin: 0; padding: 0; background-color: #0a0a0f; font-family: 'Segoe UI', Arial, sans-serif; }
  .container { max-width: 560px; margin: 0 auto; padding: 40px 20px; }
  .card { background: #111118; border: 1px solid #1e2030; border-radius: 16px; padding: 40px 36px; }
  p { color: #b0b5c4; font-size: 16px; line-height: 1.75; margin: 0 0 16px 0; }
  .em { color: #f0f0f5; font-weight: 600; }
  .accent { color: #34d399; }
  .signature { margin-top: 32px; padding-top: 24px; border-top: 1px solid #1e2030; }
  .footer { margin-top: 24px; text-align: center; color: #3a3f50; font-size: 12px; line-height: 1.6; }
</style>
</head>
<body>
<div class="container">
  <div class="card">
    <p>Này ${name},</p>
    <p>
      Bạn vừa đăng ký — và tôi muốn gửi email này không phải để chào mừng theo kiểu lịch sự, 
      mà để nói thẳng một điều:
    </p>
    <p class="em">
      Bước đơn giản nhất thường là bước nhiều người không làm.
    </p>
    <p>
      Bạn đã làm rồi. Đó là điều tốt.
    </p>
    <p>
      Tôi là Vương Duy Định — 6 năm làm solopreneur, 4 năm bán phần mềm, 
      và cũng từng là người vừa build xong thứ gì đó mà không ai mua. 
      Tôi hiểu cảm giác đó không dễ chịu chút nào.
    </p>
    <p>
      Đó là lý do tôi tạo ra hệ thống này — để giúp bạn đi đúng hướng từ đầu, 
      thay vì mất thêm vài tháng cho những thứ không ra tiền.
    </p>
    <p>
      Trong 2 ngày tới, tôi sẽ gửi cho bạn một insight mà tôi mất gần 2 năm mới nhận ra được.
      Nó ngắn, nhưng nếu bạn hiểu đúng, nó thay đổi cách bạn nhìn về việc ra sản phẩm.
    </p>
    <p class="accent">Chờ email đó nhé.</p>
    <div class="signature">
      <p style="color:#6b7280; font-size:14px;">— Định<br>Solopreneur · Founder AiFunel.com</p>
    </div>
  </div>
  <div class="footer">
    Bạn nhận được email này vì đã đăng ký tại vibecoding.io.vn<br>
    © 2026 Vương Duy Định
  </div>
</div>
</body>
</html>`,
  };
}

export function renderEmail2(name: string): { subject: string; html: string } {
  return {
    subject: `Sai lầm khiến 9/10 người build mãi không ra tiền`,
    html: `
<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  body { margin: 0; padding: 0; background-color: #0a0a0f; font-family: 'Segoe UI', Arial, sans-serif; }
  .container { max-width: 560px; margin: 0 auto; padding: 40px 20px; }
  .card { background: #111118; border: 1px solid #1e2030; border-radius: 16px; padding: 40px 36px; }
  p { color: #b0b5c4; font-size: 16px; line-height: 1.75; margin: 0 0 16px 0; }
  .em { color: #f0f0f5; font-weight: 600; }
  .accent { color: #34d399; font-weight: 600; }
  .insight-box { background: #0d1f17; border: 1px solid #1d3a2a; border-left: 3px solid #34d399; border-radius: 8px; padding: 20px 24px; margin: 24px 0; }
  .insight-box p { color: #a7f3d0; margin: 0 0 8px 0; }
  .insight-box p:last-child { margin: 0; }
  .signature { margin-top: 32px; padding-top: 24px; border-top: 1px solid #1e2030; }
  .footer { margin-top: 24px; text-align: center; color: #3a3f50; font-size: 12px; line-height: 1.6; }
</style>
</head>
<body>
<div class="container">
  <div class="card">
    <p>Này ${name},</p>
    <p>
      Tôi đã hứa sẽ chia sẻ một insight — đây rồi.
    </p>
    <p>
      Khi tôi bắt đầu làm solopreneur, tôi nghĩ bí quyết là <span class="em">build nhanh hơn, 
      dùng tool tốt hơn, học thêm nhiều hơn.</span>
    </p>
    <p>
      Và tôi đã build. Rất nhiều. Nhưng tiền không đến.
    </p>
    <p>
      Sau hai năm mò mẫm, tôi nhận ra điều này:
    </p>
    <div class="insight-box">
      <p class="em" style="color:#fff">Vấn đề không phải là bạn build chậm.</p>
      <p>Vấn đề là bạn không biết <em>ai</em> sẽ trả tiền cho thứ bạn làm — trước khi bạn làm nó.</p>
      <p>Phần lớn mọi người build xong rồi mới đi tìm người mua. Thứ tự đó ngược rồi.</p>
    </div>
    <p>
      Người ra tiền từ sản phẩm số bắt đầu từ <span class="accent">nỗi đau thật</span> của thị trường, 
      rồi mới build thứ giải quyết nỗi đau đó.
    </p>
    <p>
      Không phải "có idea hay → build → bán".
    </p>
    <p>
      Mà là: <span class="em">"ai đang đau điều gì → họ có trả tiền không → build đúng thứ đó."</span>
    </p>
    <p>
      Đây là thứ tôi dạy trong Module 2 của hệ thống — nhưng tôi giới thiệu tường tận 
      hơn trong email ngày mai.
    </p>
    <p style="color:#6b7280; font-size:14px;">
      Nếu email này có ích, bạn có thể forward cho người đang mắc kẹt ở cùng chỗ đó.
    </p>
    <div class="signature">
      <p style="color:#6b7280; font-size:14px;">— Định</p>
    </div>
  </div>
  <div class="footer">
    Bạn nhận được email này vì đã đăng ký tại vibecoding.io.vn<br>
    © 2026 Vương Duy Định
  </div>
</div>
</body>
</html>`,
  };
}

export function renderEmail3(name: string): { subject: string; html: string } {
  return {
    subject: `Hôm nay giá vẫn là 600K. Ngày kia thì không.`,
    html: `
<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  body { margin: 0; padding: 0; background-color: #0a0a0f; font-family: 'Segoe UI', Arial, sans-serif; }
  .container { max-width: 560px; margin: 0 auto; padding: 40px 20px; }
  .card { background: #111118; border: 1px solid #1e2030; border-radius: 16px; padding: 40px 36px; }
  p { color: #b0b5c4; font-size: 16px; line-height: 1.75; margin: 0 0 16px 0; }
  .em { color: #f0f0f5; font-weight: 600; }
  .cta-btn { display: inline-block; background: #10b981; color: #000; font-weight: 700; font-size: 16px; 
    text-decoration: none; padding: 14px 36px; border-radius: 50px; margin-top: 8px; }
  .price-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #1e2030; }
  .price-row:last-child { border-bottom: none; }
  .what-you-get { background: #0d1f17; border: 1px solid #1d3a2a; border-radius: 12px; padding: 20px 24px; margin: 24px 0; }
  .what-you-get p { color: #a7f3d0; margin: 0 0 8px 0; font-size: 14px; }
  .what-you-get p:last-child { margin: 0; }
  .signature { margin-top: 32px; padding-top: 24px; border-top: 1px solid #1e2030; }
  .footer { margin-top: 24px; text-align: center; color: #3a3f50; font-size: 12px; line-height: 1.6; }
</style>
</head>
<body>
<div class="container">
  <div class="card">
    <p>Này ${name},</p>
    <p>
      Tôi đã gửi bạn 2 email. Chia sẻ thẳng, không ngại va chạm.
    </p>
    <p>
      Email này sẽ ngắn hơn — vì đến lúc tôi nói thẳng về sản phẩm rồi.
    </p>
    <p class="em">
      Hệ Thống Kiếm Tiền 24/7 Với Vibe Coding.
    </p>
    <div class="what-you-get">
      <p>✓ 6 Module đi từ xóa mù → chọn idea → thiết kế sản phẩm → build → landing page → bán</p>
      <p>✓ Không dạy bạn code. Dạy bạn kiếm tiền từ AI</p>
      <p>✓ Dành riêng cho solopreneur — không cần background kỹ thuật</p>
      <p>✓ Trọn đời · Cập nhật theo thị trường</p>
    </div>
    <p>Chỉ có một điều cần nói về giá:</p>
    <div style="background:#111820; border-radius:12px; padding:16px 20px; margin:16px 0;">
      <div class="price-row"><span style="color:#9ca3af">Hôm nay</span><span style="color:#34d399; font-weight:700">600.000đ</span></div>
      <div class="price-row"><span style="color:#9ca3af">Sau 20/4</span><span style="color:#f0f0f5; font-weight:600">868.000đ</span></div>
      <div class="price-row"><span style="color:#9ca3af">Sau 30/4</span><span style="color:#f0f0f5; font-weight:600">999.000đ</span></div>
    </div>
    <p>
      Không phải chiêu trò đếm ngược cho vui. Người vào sớm phải được hưởng giá tốt nhất — 
      đó là cam kết tôi giữ từ đầu.
    </p>
    <p>
      Nếu bạn đọc đến đây mà vẫn còn do dự — thứ bạn thiếu không phải là thêm thông tin. 
      Mà là một quyết định.
    </p>
    <p style="text-align:center; margin-top:32px; margin-bottom:8px;">
      <a href="${PAYMENT_LINK}" class="cta-btn">GIỮ GIÁ 600K NGAY HÔM NAY →</a>
    </p>
    <p style="color:#6b7280; font-size:13px; text-align:center;">
      Bấm vào link để xem đầy đủ nội dung và thanh toán
    </p>
    <div class="signature">
      <p style="color:#6b7280; font-size:14px;">— Định<br>vibecoding.io.vn</p>
    </div>
  </div>
  <div class="footer">
    Bạn nhận được email này vì đã đăng ký tại vibecoding.io.vn<br>
    © 2026 Vương Duy Định · <a href="#" style="color:#3a3f50">Hủy nhận email</a>
  </div>
</div>
</body>
</html>`,
  };
}

export function renderOrderConfirmEmail(
  name: string,
  productName: string,
  amount: number,
  orderCode: string,
): { subject: string; html: string } {
  const fmtCurrency = (n: number) => n.toLocaleString('vi-VN') + 'đ';
  return {
    subject: `✅ Xác nhận đơn hàng #${orderCode} — Cảm ơn ${name}!`,
    html: `
<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  body { margin: 0; padding: 0; background-color: #0a0a0f; font-family: 'Segoe UI', Arial, sans-serif; }
  .container { max-width: 560px; margin: 0 auto; padding: 40px 20px; }
  .card { background: #111118; border: 1px solid #1e2030; border-radius: 16px; padding: 40px 36px; }
  p { color: #b0b5c4; font-size: 16px; line-height: 1.75; margin: 0 0 16px 0; }
  .em { color: #f0f0f5; font-weight: 600; }
  .success-badge { background: #0d1f17; border: 1px solid #1d3a2a; border-radius: 12px; padding: 20px 24px; margin: 24px 0; text-align:center; }
  .success-icon { font-size: 36px; margin-bottom: 8px; }
  .detail-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #1a1e2c; font-size:15px; }
  .detail-row:last-child { border-bottom: none; }
  .next-steps { background: #0d1220; border: 1px solid #1e2545; border-radius: 12px; padding: 20px 24px; margin: 24px 0; }
  .next-steps p { color: #93a7d4; font-size:14px; margin: 0 0 8px 0; }
  .next-steps p:last-child { margin: 0; }
  .signature { margin-top: 32px; padding-top: 24px; border-top: 1px solid #1e2030; }
  .footer { margin-top: 24px; text-align: center; color: #3a3f50; font-size: 12px; line-height: 1.6; }
</style>
</head>
<body>
<div class="container">
  <div class="card">
    <div class="success-badge">
      <div class="success-icon">🎉</div>
      <p style="color:#34d399; font-weight:700; font-size:18px; margin:0">Thanh toán thành công!</p>
    </div>
    <p>Này <span class="em">${name}</span>,</p>
    <p>
      Cảm ơn bạn đã tin tưởng. Đơn hàng của bạn đã được xác nhận — và tôi rất vui vì bạn đã quyết định đi sớm.
    </p>
    <div style="background:#0f1118; border:1px solid #1e2030; border-radius:12px; padding:20px 24px; margin:20px 0;">
      <p style="color:#6b7280; font-size:11px; text-transform:uppercase; letter-spacing:0.15em; margin:0 0 12px 0;">Chi tiết đơn hàng</p>
      <div class="detail-row"><span style="color:#9ca3af">Sản phẩm</span><span style="color:#f0f0f5; font-weight:600; max-width:60%; text-align:right;">${productName}</span></div>
      <div class="detail-row"><span style="color:#9ca3af">Mã đơn</span><span style="color:#34d399; font-family:monospace; font-weight:700;">${orderCode}</span></div>
      <div class="detail-row"><span style="color:#9ca3af">Số tiền</span><span style="color:#34d399; font-weight:700; font-size:18px;">${fmtCurrency(amount)}</span></div>
      <div class="detail-row"><span style="color:#9ca3af">Trạng thái</span><span style="color:#34d399; font-weight:600;">✓ Đã thanh toán</span></div>
    </div>
    <div class="next-steps">
      <p style="color:#f0f0f5; font-weight:700; font-size:14px; margin-bottom:12px;">Bước tiếp theo</p>
      <p>📱 Tôi sẽ liên hệ với bạn qua Zalo trong vòng 24 giờ để gửi tài liệu</p>
      <p>📞 Cần hỗ trợ ngay? Nhắn Zalo: <strong style="color:#93c5fd">0901234567</strong></p>
      <p>💾 Lưu lại mã đơn: <strong style="color:#34d399; font-family:monospace;">${orderCode}</strong></p>
    </div>
    <p>
      Còn một điều nữa — đừng chỉ giữ tài liệu trong máy. 
      <span class="em">Thứ tạo ra tiền là hành động, không phải kiến thức được lưu trữ.</span>
    </p>
    <div class="signature">
      <p style="color:#6b7280; font-size:14px;">— Định<br>Solopreneur · Founder AiFunel.com</p>
    </div>
  </div>
  <div class="footer">
    Bạn nhận được email này vì đã mua hàng tại vibecoding.io.vn<br>
    © 2026 Vương Duy Định
  </div>
</div>
</body>
</html>`,
  };
}

export function renderInstructionEmail(
  name: string,
  productName: string,
  amount: number,
  orderCode: string
): { subject: string; html: string } {
  const fmtCurrency = (n: number) => n.toLocaleString('vi-VN') + 'đ';
  return {
    subject: `Hướng dẫn thanh toán đơn hàng #${orderCode} — Ai Funel`,
    html: `
<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<style>
  body { margin: 0; padding: 0; background-color: #0a0a0f; font-family: 'Segoe UI', Arial, sans-serif; }
  .container { max-width: 560px; margin: 0 auto; padding: 40px 20px; }
  .card { background: #111118; border: 1px solid #1e2030; border-radius: 16px; padding: 40px 36px; }
  p { color: #b0b5c4; font-size: 16px; line-height: 1.75; margin: 0 0 16px 0; }
  .em { color: #f0f0f5; font-weight: 600; }
  .accent { color: #34d399; font-weight: 700; }
  .instruction-box { background: #0d1220; border: 1px solid #1e2545; border-radius: 12px; padding: 20px 24px; margin: 24px 0; }
  .instruction-box p { color: #93a7d4; font-size: 14px; margin: 0 0 10px 0; }
  .instruction-box strong { color: #f0f0f5; }
  .footer { margin-top: 24px; text-align: center; color: #3a3f50; font-size: 12px; line-height: 1.6; }
</style>
</head>
<body>
<div class="container">
  <div class="card">
    <p>Chào ${name},</p>
    <p>
      Bạn vừa đăng ký khóa học <span class="em">${productName}</span>. 
      Để giữ mức giá ưu đãi hiện tại và bắt đầu nhận tài liệu, bạn cần hoàn tất thanh toán.
    </p>
    <div class="instruction-box">
      <p style="color:#f0f0f5; font-weight:700; font-size:15px; margin-bottom:15px;">Thông tin chuyển khoản:</p>
      <p>🏦 Ngân hàng: <strong>MB BANK</strong></p>
      <p>💳 Số tài khoản: <strong>9778888988888</strong></p>
      <p>👤 Chủ tài khoản: <strong>VUONG DUY DINH</strong></p>
      <p>💰 Số tiền: <strong class="accent">${fmtCurrency(amount)}</strong></p>
      <p>📝 Nội dung chuyển khoản: <strong class="accent" style="font-family:monospace; font-size:18px;">${orderCode}</strong></p>
    </div>
    <p>
      <span class="em">Lưu ý cực kỳ quan trọng:</span> Hãy ghi đúng mã đơn hàng <span class="accent">${orderCode}</span> trong nội dung chuyển khoản để hệ thống tự động kích hoạt tài khoản cho bạn ngay lập tức.
    </p>
    <p>
      Nếu bạn gặp bất kỳ vấn đề gì, hãy trả lời email này hoặc nhắn tin qua Zalo hỗ trợ: 0901234567.
    </p>
    <p style="font-size:14px; color:#6b7280; margin-top:30px;">
      — Định<br>Founder AiFunel.com
    </p>
  </div>
  <div class="footer">
    Bạn nhận được email này vì đã đăng ký thông tin tại vibecoding.io.vn<br>
    © 2026 Vương Duy Định
  </div>
</div>
</body>
</html>`,
  };
}


/* ─── SEND HELPERS ─── */
export async function sendEmail(to: string, subject: string, html: string): Promise<boolean> {
  try {
    const resend = getResend();
    const { error } = await resend.emails.send({ from: FROM_EMAIL, to, subject, html });
    if (error) { console.error('[Resend]', error); return false; }
    return true;
  } catch (e) {
    console.error('[Resend] send error:', e);
    return false;
  }
}

export async function sendWelcomeEmail(to: string, name: string) {
  const { subject, html } = renderEmail1(name);
  return sendEmail(to, subject, html);
}

export async function sendNurtureEmail(to: string, name: string) {
  const { subject, html } = renderEmail2(name);
  return sendEmail(to, subject, html);
}

export async function sendSalesEmail(to: string, name: string) {
  const { subject, html } = renderEmail3(name);
  return sendEmail(to, subject, html);
}

export async function sendOrderConfirmEmail(
  to: string, name: string, productName: string, amount: number, orderCode: string
) {
  const { subject, html } = renderOrderConfirmEmail(name, productName, amount, orderCode);
  return sendEmail(to, subject, html);
}

export async function sendInstructionEmail(
  to: string, name: string, productName: string, amount: number, orderCode: string
) {
  const { subject, html } = renderInstructionEmail(name, productName, amount, orderCode);
  return sendEmail(to, subject, html);
}
