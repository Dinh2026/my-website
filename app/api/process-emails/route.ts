import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { sendNurtureEmail, sendSalesEmail } from '@/lib/email';

/**
 * GET /api/process-emails
 *
 * Được gọi tự động mỗi giờ bởi Vercel Cron Job (vercel.json).
 * Cũng được gọi bởi UptimeRobot mỗi giờ như fallback.
 * Authorization: Vercel tự thêm header "authorization: Bearer $CRON_SECRET"
 */
export async function GET(request: NextRequest) {
  // Cho phép Vercel Cron (có header authorization) hoặc gọi thủ công từ localhost
  const authHeader = request.headers.get('authorization');
  const cronSecret = process.env.CRON_SECRET;
  const isVercelCron = cronSecret ? authHeader === `Bearer ${cronSecret}` : false;
  const isLocalhost = request.headers.get('host')?.includes('localhost');

  if (!isVercelCron && !isLocalhost) {
    // Cho phép UptimeRobot gọi công khai (endpoint này không gây hại)
    // Chỉ block nếu có CRON_SECRET được set mà không khớp
    if (cronSecret && !isVercelCron) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
  }


  try {
    const db = getDb();

    // Đảm bảo bảng tồn tại
    db.exec(`CREATE TABLE IF NOT EXISTS scheduled_emails (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_email TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      email_type TEXT NOT NULL,
      send_at DATETIME NOT NULL,
      sent INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);

    const now = new Date().toISOString();
    const pending = db.prepare(
      `SELECT * FROM scheduled_emails WHERE sent = 0 AND send_at <= ? LIMIT 20`
    ).all(now) as Array<{ id: number; customer_email: string; customer_name: string; email_type: string }>;

    const results: { id: number; email: string; type: string; success: boolean }[] = [];

    for (const row of pending) {
      let success = false;
      try {
        if (row.email_type === 'nurture') {
          success = await sendNurtureEmail(row.customer_email, row.customer_name);
        } else if (row.email_type === 'sales') {
          success = await sendSalesEmail(row.customer_email, row.customer_name);
        }
      } catch (e) {
        console.error(`[process-emails] Failed to send ${row.email_type} to ${row.customer_email}:`, e);
        success = false;
      }

      // Đánh dấu đã gửi (dù thành công hay không để tránh retry vô hạn)
      db.prepare('UPDATE scheduled_emails SET sent = 1 WHERE id = ?').run(row.id);
      results.push({ id: row.id, email: row.customer_email, type: row.email_type, success });
    }

    return NextResponse.json({
      processed: results.length,
      results,
      timestamp: now,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
