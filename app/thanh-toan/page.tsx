'use client';

import { useState, useEffect } from 'react';

export default function ThanhToanPage() {
  const [amount, setAmount] = useState('');
  const [content, setContent] = useState('');
  const [qrUrl, setQrUrl] = useState('');
  const [copied, setCopied] = useState('');

  const BANK = 'MB Bank';
  const ACCOUNT = '9778888988888';
  const ACCOUNT_NAME = 'VUONG DUY DINH';

  useEffect(() => {
    const defaultContent = `DH${Date.now().toString().slice(-6)}`;
    setContent(defaultContent);
  }, []);

  useEffect(() => {
    const url = `https://qr.sepay.vn/img?acc=${ACCOUNT}&bank=MB&amount=${amount || ''}&des=${encodeURIComponent(content)}&template=compact`;
    setQrUrl(url);
  }, [amount, content]);

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopied(field);
    setTimeout(() => setCopied(''), 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 mb-4 shadow-lg shadow-purple-500/30">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Thanh Toán</h1>
          <p className="text-slate-400">Quét QR hoặc chuyển khoản thủ công</p>
        </div>

        {/* Payment Card */}
        <div className="bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 shadow-2xl">
          
          {/* Input Section */}
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Số tiền (VNĐ)</label>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="Ví dụ: 299000"
                className="w-full bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Nội dung chuyển khoản</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="flex-1 bg-white/10 border border-white/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition"
                />
                <button
                  onClick={() => copyToClipboard(content, 'content')}
                  className="px-4 py-3 bg-purple-600 hover:bg-purple-500 text-white rounded-xl transition font-medium text-sm whitespace-nowrap"
                >
                  {copied === 'content' ? '✓ Đã copy' : 'Copy'}
                </button>
              </div>
            </div>
          </div>

          {/* QR Code */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-purple-500/20 rounded-2xl blur-xl"></div>
              <div className="relative bg-white p-4 rounded-2xl shadow-xl">
                {qrUrl && (
                  <img
                    src={qrUrl}
                    alt="QR Code thanh toán Sepay"
                    className="w-56 h-56 object-contain"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Bank Info */}
          <div className="bg-white/5 rounded-2xl p-4 space-y-3">
            <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Thông tin chuyển khoản</h3>
            
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-sm">Ngân hàng</span>
              <span className="text-white font-semibold">{BANK}</span>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-sm">Số tài khoản</span>
              <div className="flex items-center gap-2">
                <span className="text-white font-mono font-semibold">{ACCOUNT}</span>
                <button
                  onClick={() => copyToClipboard(ACCOUNT, 'account')}
                  className="text-purple-400 hover:text-purple-300 text-xs transition"
                >
                  {copied === 'account' ? '✓' : '📋'}
                </button>
              </div>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-slate-400 text-sm">Chủ tài khoản</span>
              <span className="text-white font-semibold">{ACCOUNT_NAME}</span>
            </div>
            
            {amount && (
              <div className="flex justify-between items-center pt-2 border-t border-white/10">
                <span className="text-slate-400 text-sm">Số tiền</span>
                <span className="text-green-400 font-bold text-lg">
                  {Number(amount).toLocaleString('vi-VN')}đ
                </span>
              </div>
            )}
          </div>

          {/* Note */}
          <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
            <p className="text-amber-300 text-xs text-center">
              ⚡ Hệ thống tự động xác nhận thanh toán qua Sepay — vui lòng ghi đúng nội dung chuyển khoản
            </p>
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-slate-600 text-xs mt-6">
          Được bảo vệ bởi SePay · Thanh toán an toàn 100%
        </p>
      </div>
    </div>
  );
}
