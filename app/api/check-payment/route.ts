import { NextRequest, NextResponse } from 'next/server';
import { IS_SUPABASE, getDb } from '@/lib/db';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code'); // e.g. VC18232092F
  const debug = searchParams.get('debug') === '1';

  if (!code) return NextResponse.json({ error: 'Thiếu mã đơn hàng' }, { status: 400 });

  const token = (process.env.SEPAY_API_TOKEN || '').trim();
  const account = (process.env.BANK_ACCOUNT || '9778888988888').trim();

  try {
    // ──── 0. Check Order status directly first (for manual admin confirmation) ────
    if (IS_SUPABASE) {
      const { data: order } = await supabaseAdmin
        .from('orders')
        .select('id, status')
        .ilike('note', `%${code}%`)
        .maybeSingle();
      
      if (order && order.status === 'paid') {
        return NextResponse.json({ found: true, source: 'order_status', status: 'paid' });
      }
    } else {
      const db = getDb();
      const order = db.prepare("SELECT status FROM orders WHERE note LIKE ?").get(`%${code}%`) as any;
      if (order && order.status === 'paid') {
        return NextResponse.json({ found: true, source: 'order_status', status: 'paid' });
      }
    }

    // ──── 1. Check DB transactions (webhook may have already processed it) ────
    if (IS_SUPABASE) {
      const { data: tx } = await supabaseAdmin
        .from('sepay_transactions')
        .select('id, content, transfer_amount')
        .ilike('content', `%${code}%`)
        .maybeSingle();

      if (tx) {
        return NextResponse.json({ found: true, source: 'database', amount: tx.transfer_amount });
      }
    } else {
      const db = getDb();
      const tx = db.prepare('SELECT id FROM sepay_transactions WHERE content LIKE ?').get(`%${code}%`);
      if (tx) return NextResponse.json({ found: true, source: 'database' });
    }

    // ──── 2. Call SePay API directly ────
    if (!token) {
      return NextResponse.json({ found: false, error: 'SePay API token chưa được cấu hình' });
    }

    // Fetch last 50 transactions to have a wider search window
    const sepayUrl = `https://my.sepay.vn/userapi/transactions/list?account_number=${account}&limit=50`;
    const res = await fetch(sepayUrl, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

    if (!res.ok) {
      const errText = await res.text();
      console.error('[check-payment] SePay API error:', res.status, errText);
      return NextResponse.json({
        found: false,
        error: `SePay API lỗi: ${res.status}`,
        detail: errText,
      });
    }

    const data = await res.json();

    // Log structure for debugging
    console.log('[check-payment] SePay response status:', data.status, 'count:', data.transactions?.length);

    const transactions: any[] = data.transactions || data.data || [];

    if (debug) {
      // Return raw SePay data for debugging
      return NextResponse.json({
        found: false,
        debug: true,
        code,
        total_from_sepay: transactions.length,
        sample: transactions.slice(0, 3),
        raw_keys: transactions[0] ? Object.keys(transactions[0]) : [],
      });
    }

    // ── Match by content (try all possible field names SePay uses) ──
    const match = transactions.find((t: any) => {
      const content =
        t.transaction_content ||
        t.content ||
        t.description ||
        t.remark ||
        t.note ||
        '';
      return content.toUpperCase().includes(code.toUpperCase());
    });

    if (match) {
      console.log('[check-payment] Match found! SePay ID:', match.id, 'amount:', match.amount_in || match.transfer_amount);

      const sepayId = match.id || match.sepay_id;
      const amount = match.amount_in || match.transfer_amount || match.amount || 0;
      const contentField =
        match.transaction_content ||
        match.content ||
        match.description ||
        '';

      // Save to DB and mark order as paid
      if (IS_SUPABASE) {
        const { data: order } = await supabaseAdmin
          .from('orders')
          .select('id')
          .ilike('note', `%${code}%`)
          .maybeSingle();

        if (order) {
          await supabaseAdmin.from('orders').update({ status: 'paid', sepay_id: String(sepayId) }).eq('id', order.id);
          // Upsert transaction record
          await supabaseAdmin.from('sepay_transactions').upsert([{
            sepay_id: Number(sepayId),
            content: contentField,
            transfer_amount: Number(amount),
            matched_order_id: order.id,
          }], { onConflict: 'sepay_id' });
        }
      } else {
        const db = getDb();
        const order = db.prepare("SELECT id FROM orders WHERE note LIKE ? AND status = 'pending'").get(`%${code}%`) as any;
        if (order) {
          db.prepare("UPDATE orders SET status = 'paid', sepay_id = ? WHERE id = ?").run(sepayId, order.id);
          db.prepare("INSERT OR IGNORE INTO sepay_transactions (sepay_id, content, transfer_amount, matched_order_id) VALUES (?, ?, ?, ?)").run(sepayId, contentField, amount, order.id);
        }
      }

      return NextResponse.json({ found: true, source: 'sepay_api', amount, sepayId });
    }

    // Not found
    console.log('[check-payment] No match for code:', code, 'in', transactions.length, 'transactions');
    return NextResponse.json({
      found: false,
      checked: transactions.length,
      hint: 'Giao dịch chưa xuất hiện trong SePay. Thử lại sau 30 giây.',
    });

  } catch (err: any) {
    console.error('[check-payment] Exception:', err?.message);
    return NextResponse.json(
      { found: false, error: 'Lỗi kiểm tra thanh toán: ' + (err?.message || 'unknown') },
      { status: 200 }
    );
  }
}
