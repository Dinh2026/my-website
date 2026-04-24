import { NextRequest, NextResponse } from 'next/server';
import { IS_SUPABASE, getDb } from '@/lib/db';
import { supabaseAdmin } from '@/lib/supabase';
import { sendWelcomeEmail, sendNurtureEmail, sendSalesEmail } from '@/lib/email';

async function dbAll(table: string) {
  if (IS_SUPABASE) {
    const { data, error } = await supabaseAdmin.from(table).select('*').order('registered_at', { ascending: false });
    if (error) throw error;
    return data;
  }
  return getDb().prepare(`SELECT * FROM ${table} ORDER BY registered_at DESC`).all();
}

/* ─── Kiểm tra email test (có chứa +test) ─── */
function isTestEmail(email: string) {
  return email.toLowerCase().includes('+test');
}

/* ─── Lên lịch email (lưu vào scheduled_emails) ─── */
function scheduleEmail(email: string, name: string, type: 'nurture' | 'sales', delayMs: number) {
  try {
    const db = getDb();
    // Tạo bảng nếu chưa có (phòng trường hợp DB cũ)
    db.exec(`CREATE TABLE IF NOT EXISTS scheduled_emails (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_email TEXT NOT NULL,
      customer_name TEXT NOT NULL,
      email_type TEXT NOT NULL,
      send_at DATETIME NOT NULL,
      sent INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    const sendAt = new Date(Date.now() + delayMs).toISOString();
    db.prepare(
      'INSERT INTO scheduled_emails (customer_email, customer_name, email_type, send_at) VALUES (?, ?, ?, ?)'
    ).run(email, name, type, sendAt);
  } catch (e) {
    console.error('[scheduleEmail]', e);
  }
}

export async function GET() {
  try {
    const customers = await dbAll('customers');
    return NextResponse.json(customers);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, phone, zalo, email } = await request.json();
    if (!name) return NextResponse.json({ error: 'Tên không được trống' }, { status: 400 });

    let customer: any;

    if (IS_SUPABASE) {
      const { data, error } = await supabaseAdmin
        .from('customers')
        .insert([{ name, phone: phone || '', zalo: zalo || phone || '', email: email || '' }])
        .select()
        .single();
      if (error) throw error;
      customer = data;
    } else {
      const db = getDb();
      const res = db.prepare(
        'INSERT INTO customers (name, phone, zalo, email) VALUES (?, ?, ?, ?)'
      ).run(name, phone || '', zalo || phone || '', email || '');
      customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(res.lastInsertRowid);
    }

    // ── Gửi email nếu có địa chỉ email ──
    if (email) {
      const testMode = isTestEmail(email);

      // Email 1: Chào mừng — gửi ngay lập tức
      sendWelcomeEmail(email, name).catch(console.error);

      if (testMode) {
        // Test mode: gửi cả 3 email ngay lập tức
        setTimeout(() => sendNurtureEmail(email, name).catch(console.error), 3000);   // 3 giây
        setTimeout(() => sendSalesEmail(email, name).catch(console.error), 6000);    // 6 giây
        console.log(`[TEST MODE] Sending all 3 emails immediately to ${email}`);
      } else {
        // Production: lên lịch Email 2 (2 ngày) và Email 3 (3 ngày)
        const TWO_DAYS = 2 * 24 * 60 * 60 * 1000;
        const THREE_DAYS = 3 * 24 * 60 * 60 * 1000;
        scheduleEmail(email, name, 'nurture', TWO_DAYS);
        scheduleEmail(email, name, 'sales', THREE_DAYS);
        console.log(`[EMAIL] Scheduled nurture & sales emails for ${email}`);
      }
    }

    return NextResponse.json(customer, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, name, phone, zalo, email } = await request.json();
    if (IS_SUPABASE) {
      const { data, error } = await supabaseAdmin
        .from('customers')
        .update({ name, phone: phone || '', zalo: zalo || '', email: email || '' })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return NextResponse.json(data);
    } else {
      const db = getDb();
      db.prepare(
        'UPDATE customers SET name=?, phone=?, zalo=?, email=? WHERE id=?'
      ).run(name, phone || '', zalo || '', email || '', Number(id));
      const customer = db.prepare('SELECT * FROM customers WHERE id = ?').get(id);
      return NextResponse.json(customer);
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    if (IS_SUPABASE) {
      const { error } = await supabaseAdmin.from('customers').delete().eq('id', id);
      if (error) throw error;
    } else {
      getDb().prepare('DELETE FROM customers WHERE id = ?').run(Number(id));
    }
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
