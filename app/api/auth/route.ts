import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/auth/login
 * Body: { email: string, password: string }
 * Returns: { success: true, token: string } or 401
 */
export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    const adminEmail = (process.env.ADMIN_EMAIL || '').trim();
    const adminPass = (process.env.ADMIN_PASS || '').trim();

    if (
      email?.trim().toLowerCase() === adminEmail.toLowerCase() &&
      password?.trim() === adminPass &&
      adminEmail !== ''
    ) {
      // Tạo token đơn giản: base64 của email + timestamp + secret
      const secret = process.env.ADMIN_SECRET || 'fallback-secret-if-not-set';
      const payload = `${email}:${Date.now()}:${secret}`;
      const token = Buffer.from(payload).toString('base64');

      return NextResponse.json({ success: true, token });
    }

    return NextResponse.json(
      { success: false, message: 'Email hoặc mật khẩu không đúng' },
      { status: 401 }
    );
  } catch {
    return NextResponse.json({ success: false, message: 'Lỗi server' }, { status: 500 });
  }
}

/**
 * POST /api/auth/verify
 * Kiểm tra token còn hiệu lực không (24h)
 */
export async function GET(request: NextRequest) {
  const token = request.headers.get('x-admin-token') || '';
  if (!token) return NextResponse.json({ valid: false });

  try {
    const decoded = Buffer.from(token, 'base64').toString('utf8');
    const parts = decoded.split(':');
    // parts: [email, timestamp, secret, ...]
    const timestamp = parseInt(parts[1] || '0');
    const secret = process.env.ADMIN_SECRET || 'fallback-secret-if-not-set';
    const expectedSecret = parts.slice(2).join(':');

    const isExpired = Date.now() - timestamp > 24 * 60 * 60 * 1000; // 24h
    const isValid = expectedSecret === secret && !isExpired;

    return NextResponse.json({ valid: isValid });
  } catch {
    return NextResponse.json({ valid: false });
  }
}
