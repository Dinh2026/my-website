import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-6">
      <div className="text-center max-w-xl">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-4xl mx-auto mb-6 shadow-2xl shadow-purple-500/30">
          ⚡
        </div>
        <h1 className="text-4xl font-bold text-white mb-4">Hệ thống bán hàng tự động</h1>
        <p className="text-slate-400 text-lg mb-8">Nhận tiền tự động qua QR · Quản lý đơn hàng thông minh</p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/thanh-toan"
            className="px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white rounded-2xl font-semibold text-lg transition-all shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 hover:scale-105">
            💳 Trang Thanh Toán
          </Link>
          <Link href="/admin"
            className="px-8 py-4 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-2xl font-semibold text-lg transition-all backdrop-blur hover:scale-105">
            🔧 Admin Panel
          </Link>
        </div>
        <p className="text-slate-600 text-sm mt-8">Powered by SePay · Next.js · SQLite</p>
      </div>
    </main>
  );
}
