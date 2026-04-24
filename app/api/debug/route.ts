import { NextResponse } from 'next/server';

/**
 * GET /api/debug
 * Test Sepay API connection và xem raw response.
 * CHỈ DÙNG ĐỂ DEBUG — nên xóa sau khi config xong.
 */
export async function GET() {
  const rawToken = process.env.SEPAY_API_TOKEN || '';
  const token = rawToken.trim();
  const account = (process.env.BANK_ACCOUNT || '9778888988888').trim();

  const info: Record<string, any> = {
    token_length_raw: rawToken.length,
    token_length_trimmed: token.length,
    token_has_newline: rawToken !== token,
    token_preview: token.slice(0, 10) + '...' + token.slice(-4),
    account,
    timestamp: new Date().toISOString(),
  };

  if (!token) {
    return NextResponse.json({ error: 'SEPAY_API_TOKEN not set', info });
  }

  try {
    const url = `https://my.sepay.vn/userapi/transactions/list?account_number=${account}&limit=5`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      cache: 'no-store',
    });

    const text = await res.text();
    let parsed: any;
    try { parsed = JSON.parse(text); } catch { parsed = { raw: text.slice(0, 500) }; }

    return NextResponse.json({
      sepay_status: res.status,
      sepay_ok: res.ok,
      info,
      // Chỉ hiện nội dung giao dịch, ẩn thông tin nhạy cảm
      transactions_count: parsed?.transactions?.length ?? 0,
      sample_transaction: parsed?.transactions?.[0] ? {
        id: parsed.transactions[0].id,
        date: parsed.transactions[0].transaction_date,
        amount_in: parsed.transactions[0].amount_in,
        content: parsed.transactions[0].transaction_content || parsed.transactions[0].content,
      } : null,
      messages: parsed?.messages,
      error: parsed?.error || parsed?.message,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message, info });
  }
}
