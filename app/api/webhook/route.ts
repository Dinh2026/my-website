import { NextRequest, NextResponse } from 'next/server';
import { IS_SUPABASE, getDb } from '@/lib/db';
import { supabaseAdmin } from '@/lib/supabase';

export async function POST(request: NextRequest) {
  try {
    const data = await request.json();
    console.log('[webhook] Received:', JSON.stringify(data));

    const {
      id,
      gateway,
      transactionDate,
      accountNumber,
      content,
      transferType,
      transferAmount,
      referenceCode,
    } = data;

    // Extract order code from content (pattern: VC + alphanumeric)
    const orderCodeMatch = content?.match(/VC[A-Z0-9]+/i);
    const orderCode = orderCodeMatch ? orderCodeMatch[0].toUpperCase() : null;

    console.log('[webhook] Order code extracted:', orderCode, '| Amount:', transferAmount);

    if (IS_SUPABASE) {
      let matchedOrderId: number | null = null;

      // Try matching by order code in note field
      if (orderCode) {
        const { data: order } = await supabaseAdmin
          .from('orders')
          .select('id')
          .ilike('note', `%${orderCode}%`)
          .maybeSingle();

        if (order) {
          matchedOrderId = order.id;
          await supabaseAdmin
            .from('orders')
            .update({ status: 'paid', sepay_id: String(id) })
            .eq('id', matchedOrderId);
          console.log('[webhook] Matched and updated order:', matchedOrderId);
        }
      }

      // If no code match, try matching by amount
      if (!matchedOrderId) {
        const { data: order } = await supabaseAdmin
          .from('orders')
          .select('id')
          .eq('amount', Number(transferAmount))
          .eq('status', 'pending')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (order) {
          matchedOrderId = order.id;
          await supabaseAdmin
            .from('orders')
            .update({ status: 'paid', sepay_id: String(id) })
            .eq('id', matchedOrderId);
          console.log('[webhook] Matched by amount, updated order:', matchedOrderId);
        }
      }

      // Always store the raw transaction
      const { error: txErr } = await supabaseAdmin.from('sepay_transactions').upsert([{
        sepay_id: Number(id),
        gateway: gateway || '',
        transaction_date: transactionDate || '',
        account_number: accountNumber || '',
        content: content || '',
        transfer_type: transferType || '',
        transfer_amount: Number(transferAmount) || 0,
        reference_code: referenceCode || '',
        matched_order_id: matchedOrderId,
      }], { onConflict: 'sepay_id' });

      if (txErr) console.error('[webhook] Transaction insert error:', txErr.message);

    } else {
      // Local SQLite mode
      const db = getDb();
      let matchedOrder: any = null;

      if (orderCode) {
        matchedOrder = db.prepare("SELECT id, note FROM orders WHERE note LIKE ? AND status = 'pending'").get(`%${orderCode}%`);
      }
      if (!matchedOrder) {
        matchedOrder = db.prepare("SELECT id, note FROM orders WHERE amount = ? AND status = 'pending' ORDER BY created_at DESC LIMIT 1").get(Number(transferAmount));
      }

      db.prepare(`INSERT OR IGNORE INTO sepay_transactions 
        (sepay_id, gateway, transaction_date, account_number, content, transfer_type, transfer_amount, reference_code, matched_order_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(
        Number(id), gateway || '', transactionDate || '', accountNumber || '',
        content || '', transferType || '', Number(transferAmount),
        referenceCode || '', matchedOrder ? Number(matchedOrder.id) : null
      );

      if (matchedOrder) {
        db.prepare("UPDATE orders SET status = 'paid', sepay_id = ? WHERE id = ?").run(String(id), Number(matchedOrder.id));
      }
    }

    return NextResponse.json({ success: true, received: true });
  } catch (error: any) {
    console.error('[webhook] Error:', error?.message);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET() {
  // Health check — SePay uses this to verify webhook URL
  return NextResponse.json({
    status: 'active',
    message: 'Webhook endpoint ready',
    timestamp: new Date().toISOString(),
  });
}
