'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

/* ─── CONSTANTS ─── */
const PRODUCT_PRICE = 600000;
const BANK = 'MB Bank';
const ACCOUNT = '9778888988888';
const ACCOUNT_NAME = 'VUONG DUY DINH';
const DEFAULT_PRODUCT = {
  id: 0,
  name: 'Hệ Thống Kiếm Tiền 24/7 Với Vibe Coding',
  price: PRODUCT_PRICE,
  description: '6 Module · Solopreneur · Vibe Coding',
  quantity: 999,
};

type Product = { id: number; name: string; price: number; description: string; quantity: number };
type CheckState = 'idle' | 'checking' | 'not_found' | 'error' | 'success';
type VoucherState = 'idle' | 'checking' | 'valid' | 'invalid';

/* ─── HELPERS ─── */
function generateCode() {
  const ts = Date.now().toString().slice(-6);
  const rand = Math.random().toString(36).slice(2, 5).toUpperCase();
  return `VC${ts}${rand}`;
}

function InfoRow({
  label, value, onCopy, copied,
}: { label: string; value: string; onCopy?: () => void; copied?: boolean }) {
  return (
    <div className="flex justify-between items-center py-2.5">
      <span className="text-gray-500 text-sm">{label}</span>
      <div className="flex items-center gap-2">
        <span className="text-white font-semibold text-sm">{value}</span>
        {onCopy && (
          <button
            onClick={onCopy}
            className={`text-xs px-2.5 py-1 rounded-lg transition font-semibold ${
              copied ? 'bg-emerald-500/30 text-emerald-300' : 'bg-white/[0.07] hover:bg-white/[0.12] text-gray-400'
            }`}
          >
            {copied ? '✓' : '📋'}
          </button>
        )}
      </div>
    </div>
  );
}

/* ─── STEP INDICATOR ─── */
function StepIndicator({ current }: { current: number }) {
  const steps = ['Thông tin', 'Thanh toán', 'Hoàn tất'];
  return (
    <div className="flex items-center justify-center gap-0 mb-10">
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <div key={i} className="flex items-center">
            <div className="flex flex-col items-center gap-1.5">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                done ? 'bg-emerald-500 text-black shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                : active ? 'bg-emerald-500/20 border-2 border-emerald-500 text-emerald-400'
                : 'bg-white/[0.05] border border-white/[0.1] text-gray-600'
              }`}>{done ? '✓' : i + 1}</div>
              <span className={`text-[11px] font-semibold ${active ? 'text-emerald-400' : done ? 'text-emerald-400/60' : 'text-gray-600'}`}>
                {s}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`w-16 sm:w-24 h-px mx-1 mb-5 transition-colors ${done ? 'bg-emerald-500/50' : 'bg-white/[0.06]'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

/* ─── MAIN PAGE ─── */
export default function ThanhToanKhoaHocPage() {
  const [orderCode] = useState(() => generateCode());
  const [copied, setCopied] = useState('');
  const [stepIdx, setStepIdx] = useState(0); // 0=info, 1=payment, 2=success
  const step = ['info', 'payment', 'success'][stepIdx] as 'info' | 'payment' | 'success';

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerZalo, setCustomerZalo] = useState('');

  const [product, setProduct] = useState<Product>(DEFAULT_PRODUCT);
  const [submitting, setSubmitting] = useState(false);
  const [checkState, setCheckState] = useState<CheckState>('idle');
  const [checkMsg, setCheckMsg] = useState('');
  const checkCount = useRef(0);

  // Voucher state
  const [voucherInput, setVoucherInput] = useState('');
  const [voucherState, setVoucherState] = useState<VoucherState>('idle');
  const [voucherMsg, setVoucherMsg] = useState('');
  const [voucherCode, setVoucherCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [finalPrice, setFinalPrice] = useState(PRODUCT_PRICE);

  /* Load sản phẩm từ CRM */
  useEffect(() => {
    fetch('/api/products')
      .then(r => r.json())
      .then((products: Product[]) => {
        const p = products.find((p: Product) => p.price === PRODUCT_PRICE) || products[0];
        if (p) {
          setProduct(p);
          setFinalPrice(p.price);
        }
      })
      .catch(() => {});
  }, []);

  const qrUrl = `https://qr.sepay.vn/img?acc=${ACCOUNT}&bank=MB&amount=${finalPrice}&des=${encodeURIComponent(orderCode)}&template=compact`;

  const copy = useCallback((text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(''), 2500);
  }, []);

  /* ── Áp dụng voucher ── */
  const handleApplyVoucher = async () => {
    if (!voucherInput.trim()) return;
    setVoucherState('checking');
    try {
      const res = await fetch('/api/voucher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: voucherInput.trim(), originalPrice: product.price }),
      });
      const data = await res.json();

      if (data.valid) {
        setVoucherState('valid');
        setVoucherCode(data.code);
        setDiscountAmount(data.discountAmount);
        setFinalPrice(data.finalPrice);
        setVoucherMsg(data.message);
      } else {
        setVoucherState('invalid');
        setVoucherMsg(data.message);
        setDiscountAmount(0);
        setFinalPrice(product.price);
      }
    } catch {
      setVoucherState('invalid');
      setVoucherMsg('❌ Không thể kiểm tra voucher, thử lại sau');
    }
  };

  const handleRemoveVoucher = () => {
    setVoucherState('idle');
    setVoucherInput('');
    setVoucherCode('');
    setDiscountAmount(0);
    setFinalPrice(product.price);
    setVoucherMsg('');
  };

  /* ── Bước 1: Submit thông tin → tạo đơn hàng trong CRM ── */
  const handleProceed = async () => {
    if (!customerName.trim() || !customerPhone.trim()) return;
    setSubmitting(true);
    try {
      const custRes = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: customerName,
          phone: customerPhone,
          email: customerEmail || '',
          zalo: customerZalo || customerPhone,
        }),
      });
      const customer = await custRes.json();

      const noteVoucher = voucherCode ? ` | Voucher: ${voucherCode} (-${discountAmount.toLocaleString('vi-VN')}đ)` : '';

      await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer_id: customer.id || null,
          customer_name: customerName,
          product_id: product.id || null,
          product_name: product.name,
          amount: finalPrice,
          status: 'pending',
          note: `Mã đơn: ${orderCode} | SĐT: ${customerPhone}${noteVoucher}`,
        }),
      });
    } catch {
      // Tiếp tục hiển thị trang thanh toán dù CRM lỗi
    }
    setSubmitting(false);
    setStepIdx(1);
  };

  /* ── Bước 2: Kiểm tra thanh toán qua Sepay API ── */
  const handleCheckPayment = async () => {
    setCheckState('checking');
    checkCount.current += 1;

    try {
      const res = await fetch(`/api/check-payment?code=${orderCode}`);
      const data = await res.json();

      if (data.found) {
        setCheckState('success');
        setTimeout(() => setStepIdx(2), 800);
      } else if (data.error?.includes('SePay')) {
        setCheckState('error');
        setCheckMsg('Không thể kết nối SePay lúc này. Nếu bạn đã chuyển tiền, đơn hàng sẽ được xác nhận tự động trong vài phút.');
      } else {
        setCheckState('not_found');
        const attempt = checkCount.current;
        if (attempt === 1) {
          setCheckMsg('Hệ thống chưa ghi nhận giao dịch. Giao dịch thường mất 30 giây – 2 phút để hiển thị. Vui lòng thử lại sau.');
        } else if (attempt === 2) {
          setCheckMsg('Vẫn chưa thấy giao dịch. Hãy kiểm tra lại nội dung chuyển khoản có đúng mã không: ' + orderCode);
        } else {
          setCheckMsg('Hệ thống chưa xác nhận được thanh toán của bạn. Liên hệ hỗ trợ qua Zalo nếu cần: 0901234567.');
        }
      }
    } catch {
      setCheckState('error');
      setCheckMsg('Không thể kiểm tra lúc này. Nếu bạn đã chuyển tiền, đơn hàng sẽ được xác nhận tự động qua webhook.');
    }
  };

  /* ── Tự động kiểm tra thanh toán (Polling) ── */
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (stepIdx === 1 && checkState !== 'success') {
      timer = setInterval(() => {
        // Chỉ tự động check nếu không đang trong quá trình check thủ công
        if (checkState !== 'checking') {
          handleCheckPayment();
        }
      }, 5000); // Check mỗi 5 giây
    }
    return () => { if (timer) clearInterval(timer); };
  }, [stepIdx, checkState, orderCode]); // eslint-disable-line react-hooks/exhaustive-deps

  const resetCheck = () => {
    setCheckState('idle');
    setCheckMsg('');
  };

  return (
    <div className="min-h-screen bg-[#060609] text-white antialiased" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      {/* BG glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[500px] rounded-full bg-emerald-500/[0.04] blur-[130px]" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[300px] rounded-full bg-teal-500/[0.03] blur-[100px]" />
      </div>

      <div className="relative max-w-lg mx-auto px-5 py-10">
        {/* Back link */}
        <a href="/khoa-hoc" className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-300 text-sm mb-8 transition-colors group">
          <span className="group-hover:-translate-x-0.5 transition-transform">←</span>
          Về trang khóa học
        </a>

        {/* Step indicator */}
        <StepIndicator current={stepIdx} />

        {/* ════════ STEP 0: INFO ════════ */}
        {step === 'info' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 mb-4 shadow-[0_0_24px_rgba(16,185,129,0.2)]">
                <span className="text-2xl">⚡</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black mb-2">Đăng ký khóa học</h1>
              <p className="text-gray-500 text-base">Điền thông tin để nhận tài liệu</p>
            </div>

            {/* Product card with price */}
            <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-5 mb-6 hover:border-emerald-500/20 transition-colors">
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <p className="text-white font-bold text-base leading-snug">{product.name}</p>
                  <p className="text-gray-500 text-sm mt-1">{product.description || '6 Module · Trọn đời · AI-Powered'}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  {discountAmount > 0 ? (
                    <div>
                      <p className="text-gray-500 text-sm line-through">{product.price.toLocaleString('vi-VN')}đ</p>
                      <p className="text-emerald-400 font-black text-2xl">{finalPrice.toLocaleString('vi-VN')}đ</p>
                    </div>
                  ) : (
                    <p className="text-emerald-400 font-black text-2xl">{(product.price / 1000).toFixed(0)}K</p>
                  )}
                  <div className="flex items-center gap-1.5 mt-1 justify-end">
                    <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                    <span className="text-emerald-400 text-xs font-semibold">Giá ưu đãi</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Form fields */}
            <div className="space-y-4 mb-5">
              {[
                { id: 'name', label: 'Họ và tên *', type: 'text', value: customerName, onChange: setCustomerName, placeholder: 'Nguyễn Văn A', required: true },
                { id: 'email', label: 'Email *', type: 'email', value: customerEmail, onChange: setCustomerEmail, placeholder: 'email@gmail.com', required: true },
                { id: 'phone', label: 'Số điện thoại *', type: 'tel', value: customerPhone, onChange: setCustomerPhone, placeholder: '0901234567', required: true },
                { id: 'zalo', label: 'Zalo (để gửi tài liệu)', type: 'tel', value: customerZalo, onChange: setCustomerZalo, placeholder: 'Để trống nếu Zalo = SĐT trên', required: false },
              ].map(({ id, label, type, value, onChange, placeholder }) => (
                <div key={id}>
                  <label className="block text-sm font-semibold text-gray-400 mb-2">{label}</label>
                  <input
                    id={id}
                    type={type}
                    value={value}
                    onChange={e => onChange(e.target.value)}
                    placeholder={placeholder}
                    className="w-full bg-white/[0.04] border border-white/[0.1] rounded-xl px-4 py-3.5 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition text-base"
                  />
                </div>
              ))}
            </div>

            {/* Voucher field */}
            <div className="mb-7">
              <label className="block text-sm font-semibold text-gray-400 mb-2">Mã giảm giá (nếu có)</label>

              {voucherState === 'valid' ? (
                // Applied voucher display
                <div className="flex items-center justify-between bg-emerald-500/[0.08] border border-emerald-500/30 rounded-xl px-4 py-3.5">
                  <div>
                    <span className="text-emerald-400 font-black font-mono text-base">{voucherCode}</span>
                    <p className="text-emerald-300/70 text-xs mt-0.5">{voucherMsg}</p>
                  </div>
                  <button
                    onClick={handleRemoveVoucher}
                    className="text-gray-500 hover:text-red-400 text-sm transition ml-3 flex-shrink-0"
                  >
                    ✕ Bỏ
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={e => setVoucherInput(e.target.value.toUpperCase())}
                    onKeyDown={e => e.key === 'Enter' && handleApplyVoucher()}
                    placeholder="Nhập mã voucher..."
                    className="flex-1 bg-white/[0.04] border border-white/[0.1] rounded-xl px-4 py-3.5 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition text-base uppercase tracking-widest"
                  />
                  <button
                    onClick={handleApplyVoucher}
                    disabled={!voucherInput.trim() || voucherState === 'checking'}
                    className="px-5 py-3.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-bold text-sm transition border border-emerald-500/30 disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    {voucherState === 'checking' ? '...' : 'Áp dụng'}
                  </button>
                </div>
              )}

              {/* Voucher error */}
              {voucherState === 'invalid' && (
                <p className="text-red-400 text-xs mt-2 font-medium">{voucherMsg}</p>
              )}

              {/* Discount summary */}
              {discountAmount > 0 && (
                <div className="mt-3 bg-emerald-500/[0.06] border border-emerald-500/20 rounded-xl px-4 py-3 flex justify-between items-center">
                  <span className="text-gray-400 text-sm">Giảm giá</span>
                  <span className="text-emerald-400 font-black text-base">-{discountAmount.toLocaleString('vi-VN')}đ</span>
                </div>
              )}
              {discountAmount > 0 && (
                <div className="mt-2 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 flex justify-between items-center">
                  <span className="text-white font-bold text-sm">Tổng thanh toán</span>
                  <span className="text-emerald-400 font-black text-xl">{finalPrice.toLocaleString('vi-VN')}đ</span>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <button
                onClick={handleProceed}
                disabled={!customerName.trim() || !customerPhone.trim() || !customerEmail.trim() || submitting}
                className="w-full py-4 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-black text-lg transition-all shadow-[0_0_30px_rgba(16,185,129,0.35)] hover:shadow-[0_0_50px_rgba(16,185,129,0.55)] disabled:opacity-40 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0"
              >
                {submitting ? '⏳ Đang xử lý...' : 'Tiếp tục → Thanh toán'}
              </button>
              <p className="text-gray-600 text-xs text-center">🔒 Thông tin chỉ dùng để gửi tài liệu khóa học</p>
            </div>
          </div>
        )}

        {/* ════════ STEP 1: PAYMENT ════════ */}
        {step === 'payment' && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="text-center mb-7">
              <h1 className="text-2xl sm:text-3xl font-black mb-2">Thanh toán</h1>
              <p className="text-gray-500 text-base">Quét QR hoặc chuyển khoản thủ công</p>
            </div>

            {/* QR + Bank Info Card */}
            <div className="bg-white/[0.03] border border-white/[0.08] rounded-3xl p-6 sm:p-7 mb-4">
              {/* Amount */}
              <div className="text-center mb-6">
                <p className="text-gray-500 text-xs uppercase tracking-widest mb-1 font-semibold">Số tiền cần chuyển</p>
                {discountAmount > 0 && (
                  <p className="text-gray-600 text-lg line-through mb-1">{product.price.toLocaleString('vi-VN')}đ</p>
                )}
                <p className="text-5xl font-black text-emerald-400 drop-shadow-[0_0_20px_rgba(16,185,129,0.4)]">
                  {finalPrice.toLocaleString('vi-VN')}đ
                </p>
                {discountAmount > 0 && (
                  <div className="inline-flex items-center gap-1.5 mt-2 bg-emerald-500/20 border border-emerald-500/30 rounded-full px-3 py-1">
                    <span className="text-emerald-400 text-xs font-bold">🎟 Đã áp voucher {voucherCode}</span>
                  </div>
                )}
              </div>

              {/* QR Code */}
              <div className="flex justify-center mb-6">
                <div className="relative">
                  <div className="absolute inset-0 bg-emerald-500/15 rounded-2xl blur-xl scale-110" />
                  <div className="relative bg-white rounded-2xl p-3.5 shadow-2xl">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={qrUrl}
                      alt="QR Code Sepay MB Bank"
                      width={220}
                      height={220}
                      className="w-52 h-52 sm:w-56 sm:h-56 object-contain"
                    />
                  </div>
                  <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 bg-emerald-500 text-black text-xs font-black px-4 py-1.5 rounded-full whitespace-nowrap shadow-lg">
                    Quét bằng app ngân hàng
                  </div>
                </div>
              </div>

              {/* Bank info */}
              <div className="space-y-0 border-t border-white/[0.06] pt-5 mt-3 divide-y divide-white/[0.04]">
                <InfoRow label="Ngân hàng" value={BANK} />
                <InfoRow label="Số tài khoản" value={ACCOUNT} onCopy={() => copy(ACCOUNT, 'account')} copied={copied === 'account'} />
                <InfoRow label="Chủ tài khoản" value={ACCOUNT_NAME} />
                <div className="flex justify-between items-center py-2.5">
                  <span className="text-gray-500 text-sm">Nội dung CK</span>
                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400 font-black text-base font-mono tracking-wider">{orderCode}</span>
                    <button
                      onClick={() => copy(orderCode, 'code')}
                      className={`text-xs px-2.5 py-1 rounded-lg transition font-semibold ${copied === 'code' ? 'bg-emerald-500/30 text-emerald-300' : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400'}`}
                    >
                      {copied === 'code' ? '✓ Đã copy' : '📋 Copy'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Warning */}
            <div className="bg-amber-500/[0.08] border border-amber-500/20 rounded-2xl p-4 mb-5">
              <p className="text-amber-300 text-sm text-center font-medium leading-relaxed">
                ⚡ Ghi <strong>đúng nội dung</strong>{' '}
                <code className="bg-amber-500/20 px-2 py-0.5 rounded text-amber-200 font-mono">{orderCode}</code>
                {' '}để hệ thống tự xác nhận ngay
              </p>
            </div>

            {/* Steps */}
            <div className="space-y-2 mb-7">
              {[
                { n: '1', text: 'Mở app ngân hàng → Chọn Quét QR' },
                { n: '2', text: `Nhập đúng nội dung: ${orderCode}` },
                { n: '3', text: `Chuyển ${finalPrice.toLocaleString('vi-VN')}đ → Bấm xác nhận` },
              ].map(({ n, text }) => (
                <div key={n} className="flex items-start gap-4 bg-white/[0.02] border border-white/[0.05] rounded-xl px-4 py-3">
                  <span className="w-7 h-7 rounded-full bg-emerald-500/20 text-emerald-400 text-sm font-black flex items-center justify-center flex-shrink-0 mt-0.5">{n}</span>
                  <p className="text-gray-300 text-sm">{text}</p>
                </div>
              ))}
            </div>

            {/* Check payment notification */}
            {checkState === 'not_found' && (
              <div className="bg-red-500/[0.08] border border-red-500/20 rounded-2xl p-4 mb-4 animate-in fade-in duration-300">
                <p className="text-red-300 text-sm text-center font-medium leading-relaxed">❌ {checkMsg}</p>
              </div>
            )}
            {checkState === 'error' && (
              <div className="bg-amber-500/[0.08] border border-amber-500/20 rounded-2xl p-4 mb-4 animate-in fade-in duration-300">
                <p className="text-amber-300 text-sm text-center font-medium leading-relaxed">⚠️ {checkMsg}</p>
              </div>
            )}
            {checkState === 'success' && (
              <div className="bg-emerald-500/[0.12] border border-emerald-500/30 rounded-2xl p-4 mb-4 animate-in fade-in duration-300">
                <p className="text-emerald-300 text-sm text-center font-black">✅ Đã phát hiện giao dịch! Đang chuyển sang trang xác nhận...</p>
              </div>
            )}

            {/* CTA buttons */}
            <div className="space-y-3">
              <button
                onClick={checkState === 'not_found' || checkState === 'error' ? () => { resetCheck(); handleCheckPayment(); } : handleCheckPayment}
                disabled={checkState === 'checking' || checkState === 'success'}
                className="w-full py-4 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-black text-lg transition-all shadow-[0_0_30px_rgba(16,185,129,0.35)] hover:shadow-[0_0_50px_rgba(16,185,129,0.55)] disabled:opacity-60 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0"
              >
                {checkState === 'checking' ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-black/40 border-t-black rounded-full animate-spin" />
                    Đang kiểm tra giao dịch...
                  </span>
                ) : checkState === 'success' ? (
                  '✅ Đã xác nhận!'
                ) : checkState === 'not_found' || checkState === 'error' ? (
                  '🔄 Kiểm tra lại'
                ) : (
                  '✅ Tôi đã chuyển tiền xong'
                )}
              </button>

              <button onClick={() => setStepIdx(0)} className="w-full py-3 rounded-full text-gray-500 hover:text-gray-300 text-sm transition">
                ← Quay lại
              </button>
            </div>
          </div>
        )}

        {/* ════════ STEP 2: SUCCESS ════════ */}
        {step === 'success' && (
          <div className="animate-in fade-in zoom-in-95 duration-500 text-center">
            <div className="relative mb-8">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-48 h-48 rounded-full bg-emerald-500/10 blur-3xl" />
              </div>
              <div className="relative w-24 h-24 rounded-full bg-emerald-500/20 border-2 border-emerald-500/50 flex items-center justify-center mx-auto mb-6 shadow-[0_0_50px_rgba(16,185,129,0.35)]">
                <span className="text-4xl">🎉</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-white mb-3">Thanh toán thành công!</h1>
              <p className="text-gray-400 text-lg">
                Cảm ơn <span className="text-white font-bold">{customerName}</span> đã tin tưởng!
              </p>
            </div>

            {/* Order details */}
            <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-6 mb-6 text-left">
              <p className="text-gray-500 text-xs uppercase tracking-widest mb-4 font-semibold text-center">Chi tiết đơn hàng</p>
              <div className="space-y-0 divide-y divide-white/[0.05]">
                <div className="flex justify-between py-2.5">
                  <span className="text-gray-500 text-sm">Mã đơn</span>
                  <span className="text-emerald-400 font-mono font-bold">{orderCode}</span>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-gray-500 text-sm">Khóa học</span>
                  <span className="text-white font-semibold text-sm text-right max-w-[55%] leading-snug">{product.name}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between py-2.5">
                    <span className="text-gray-500 text-sm">Voucher</span>
                    <span className="text-emerald-400 font-bold text-sm">🎟 {voucherCode} (-{discountAmount.toLocaleString('vi-VN')}đ)</span>
                  </div>
                )}
                <div className="flex justify-between py-2.5">
                  <span className="text-gray-500 text-sm">Trạng thái</span>
                  <span className="text-emerald-400 font-bold text-sm">✓ Đã thanh toán</span>
                </div>
                <div className="flex justify-between py-3">
                  <span className="text-gray-500 text-sm">Số tiền</span>
                  <span className="text-emerald-400 font-black text-xl">{finalPrice.toLocaleString('vi-VN')}đ</span>
                </div>
              </div>
            </div>

            {/* Next steps */}
            <div className="bg-emerald-500/[0.06] border border-emerald-500/20 rounded-2xl p-5 mb-7 text-left">
              <p className="text-emerald-400 font-black text-sm uppercase tracking-widest mb-3">Bước tiếp theo</p>
              <div className="space-y-2">
                {[
                  `📱 Tài liệu sẽ gửi vào Zalo ${customerZalo || customerPhone} trong 24 giờ`,
                  customerEmail ? `📧 Xác nhận cũng gửi về email: ${customerEmail}` : '',
                  '💾 Lưu lại mã đơn hàng của bạn: ' + orderCode,
                  '📞 Hỗ trợ: Nhắn Zalo 0901234567 nếu có thắc mắc',
                ].filter(Boolean).map((s, i) => (
                  <p key={i} className="text-gray-300 text-sm leading-relaxed">{s}</p>
                ))}
              </div>
            </div>

            <a
              href="/khoa-hoc"
              className="block w-full py-4 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-black text-lg transition-all shadow-[0_0_30px_rgba(16,185,129,0.35)] hover:shadow-[0_0_50px_rgba(16,185,129,0.55)] hover:-translate-y-0.5"
            >
              ← Về trang khóa học
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
