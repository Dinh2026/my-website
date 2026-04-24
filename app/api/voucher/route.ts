import { NextRequest, NextResponse } from 'next/server';

// ── Danh sách voucher hardcoded (có thể mở rộng sang DB sau) ──
const VOUCHERS: Record<string, { discount: number; type: 'fixed' | 'percent'; description: string; active: boolean }> = {
  'DINH1K': {
    discount: 599000, // 600000 - 1000 = 599000 off
    type: 'fixed',
    description: 'Giảm còn 1.000đ',
    active: true,
  },
  'VIBE1K': {
    discount: 599000,
    type: 'fixed',
    description: 'Giảm còn 1.000đ',
    active: true,
  },
  'VIBE2K': {
    discount: 598000, // 600000 - 2000 = 598000 off
    type: 'fixed',
    description: 'Giảm còn 2.000đ',
    active: true,
  },
  'VIBECODE50': {
    discount: 50,
    type: 'percent',
    description: 'Giảm 50%',
    active: true,
  },
  'EARLY20': {
    discount: 20,
    type: 'percent',
    description: 'Giảm 20% Early Bird',
    active: true,
  },
};

export async function POST(request: NextRequest) {
  try {
    const { code, originalPrice } = await request.json();

    if (!code || !originalPrice) {
      return NextResponse.json({ valid: false, message: 'Thiếu thông tin' }, { status: 400 });
    }

    const voucher = VOUCHERS[code.trim().toUpperCase()];

    if (!voucher || !voucher.active) {
      return NextResponse.json({
        valid: false,
        message: '❌ Mã voucher không hợp lệ hoặc đã hết hạn',
      });
    }

    let discountAmount = 0;
    if (voucher.type === 'fixed') {
      discountAmount = voucher.discount;
    } else if (voucher.type === 'percent') {
      discountAmount = Math.round(originalPrice * voucher.discount / 100);
    }

    const finalPrice = Math.max(1000, originalPrice - discountAmount); // Tối thiểu 1000đ

    return NextResponse.json({
      valid: true,
      code: code.trim().toUpperCase(),
      description: voucher.description,
      discountAmount,
      finalPrice,
      message: `✅ Áp dụng thành công: ${voucher.description}`,
    });

  } catch (err: any) {
    return NextResponse.json({ valid: false, message: 'Lỗi hệ thống' }, { status: 500 });
  }
}
