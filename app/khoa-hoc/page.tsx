'use client';

import { useState, useEffect, useRef, ReactNode } from 'react';

/* ─── DATA ─── */
const PRICE_TIERS = [
  { date: '20/4', price: '868.000đ', ts: new Date('2026-04-20T00:00:00+07:00').getTime() },
  { date: '30/4', price: '999.000đ', ts: new Date('2026-04-30T00:00:00+07:00').getTime() },
  { date: '15/5', price: '1.268.000đ', ts: new Date('2026-05-15T00:00:00+07:00').getTime() },
];

/* ─── HOOKS ─── */
function useCountdown(target: number) {
  const [t, setT] = useState({ d: 0, h: 0, m: 0, s: 0 });
  useEffect(() => {
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setT({ d: Math.floor(diff / 86400000), h: Math.floor((diff % 86400000) / 3600000), m: Math.floor((diff % 3600000) / 60000), s: Math.floor((diff % 60000) / 1000) });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  return t;
}

function useInView(threshold = 0.12) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, visible };
}

/* ─── ATOMS ─── */
function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const { ref, visible } = useInView();
  return (
    <div ref={ref} className={`transition-all duration-700 ease-out ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

function TimeBox({ v, label }: { v: number; label: string }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-[4.5rem] h-[4.5rem] sm:w-[5.5rem] sm:h-[5.5rem] rounded-2xl flex items-center justify-center text-[1.75rem] sm:text-[2.25rem] font-bold tabular-nums overflow-hidden" style={{ fontFamily: 'var(--font-heading)' }}>
        <div className="absolute inset-0 bg-gradient-to-b from-[#0f1a14] to-[#080d0a] border border-emerald-500/30 rounded-2xl" />
        <div className="absolute inset-0 bg-emerald-500/[0.05]" />
        <span className="relative text-emerald-400 drop-shadow-[0_0_12px_rgba(16,185,129,0.4)]">
          {String(v).padStart(2, '0')}
        </span>
      </div>
      <span className="text-[10px] text-gray-600 uppercase tracking-[0.2em] font-medium" style={{ fontFamily: 'var(--font-body)' }}>{label}</span>
    </div>
  );
}

function Tag({ text, color = 'emerald' }: { text: string; color?: 'emerald' | 'red' | 'amber' }) {
  const c = {
    emerald: 'text-emerald-400 border-emerald-500/25 bg-emerald-500/[0.06]',
    red: 'text-red-400 border-red-500/25 bg-red-500/[0.06]',
    amber: 'text-amber-400 border-amber-500/25 bg-amber-500/[0.06]',
  }[color];
  return <span className={`inline-block text-[10px] font-semibold uppercase tracking-[0.25em] border px-4 py-1.5 rounded-full mb-5 ${c}`} style={{ fontFamily: 'var(--font-body)' }}>{text}</span>;
}

function CTA({ label = 'SỞ HỮU NGAY VỚI 600K', size = 'md', href = '/thanh-toan-khoa-hoc' }: { label?: string; size?: 'sm' | 'md' | 'lg'; href?: string }) {
  const sz = { sm: 'px-6 py-3 text-sm', md: 'px-8 py-4 text-[15px]', lg: 'px-10 py-[1.15rem] text-base sm:text-lg' }[size];
  return (
    <a href={href} className={`group relative inline-flex items-center gap-3 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-full transition-all duration-300 shadow-[0_0_40px_rgba(16,185,129,0.35)] hover:shadow-[0_0_70px_rgba(16,185,129,0.55)] hover:-translate-y-1 active:translate-y-0 ${sz}`} style={{ fontFamily: 'var(--font-heading)' }}>
      <span className="absolute inset-0 rounded-full bg-white/0 group-hover:bg-white/10 transition-all duration-300" />
      <span className="relative flex items-center gap-2">
        {label}
        <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" /></svg>
      </span>
    </a>
  );
}

function Divider() {
  return (
    <div className="relative my-16 sm:my-20 flex items-center justify-center">
      <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/[0.04]" /></div>
      <div className="relative bg-[#060609] px-4 flex items-center gap-1.5">
        <div className="w-1 h-1 rounded-full bg-emerald-500/40" />
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500/60" />
        <div className="w-1 h-1 rounded-full bg-emerald-500/40" />
      </div>
    </div>
  );
}

function GlassCard({ children, className = '', glow = false }: { children: ReactNode; className?: string; glow?: boolean }) {
  return (
    <div className={`glass-card relative overflow-hidden ${glow ? 'hover:shadow-[0_0_50px_rgba(16,185,129,0.08)]' : ''} ${className}`}>
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.015] to-transparent pointer-events-none" />
      <div className="relative">{children}</div>
    </div>
  );
}

function FAQ({ q, a }: { q: string; a: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`glass-card overflow-hidden transition-all duration-400 ${open ? '!border-emerald-500/25' : ''}`}>
      <button onClick={() => setOpen(!open)} className="w-full flex items-center justify-between px-6 py-5 text-left gap-4 cursor-pointer">
        <span className="font-semibold text-white text-[15px] sm:text-base leading-snug" style={{ fontFamily: 'var(--font-heading)' }}>{q}</span>
        <span className={`w-7 h-7 rounded-lg bg-white/[0.04] flex items-center justify-center text-emerald-400 text-base font-bold flex-shrink-0 transition-all duration-300 ${open ? 'rotate-45 bg-emerald-500/15' : ''}`}>+</span>
      </button>
      <div className={`overflow-hidden transition-all duration-500 ${open ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="px-6 pb-5 text-gray-400 text-[15px] leading-relaxed border-t border-white/[0.04] pt-4">{a}</div>
      </div>
    </div>
  );
}

function Module({ num, title, items, results }: { num: string; title: string; items: string[]; results: string[] }) {
  return (
    <Reveal>
      <GlassCard className="p-6 sm:p-7" glow>
        <div className="flex items-start gap-4 mb-5">
          <span className="flex-shrink-0 w-10 h-10 rounded-xl bg-emerald-500 text-black font-bold text-sm flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.35)] mt-0.5" style={{ fontFamily: 'var(--font-heading)' }}>
            {num}
          </span>
          <h3 className="font-bold text-white text-lg leading-snug">{title}</h3>
        </div>
        <ul className="space-y-2.5 mb-5">
          {items.map((item, i) => (
            <li key={i} className="flex items-start gap-3 text-gray-400 text-[15px]">
              <span className="text-emerald-500 mt-0.5 flex-shrink-0 text-xs">▸</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <div className="pt-4 border-t border-white/[0.05] space-y-1">
          {results.map((r, i) => (
            <p key={i} className="text-emerald-400 text-[15px] font-medium">{r}</p>
          ))}
        </div>
      </GlassCard>
    </Reveal>
  );
}

function Mistake({ num, title, body }: { num: string; title: string; body: ReactNode }) {
  return (
    <Reveal>
      <div className="relative pl-8 border-l-2 border-red-500/25 py-1 mb-10">
        <span className="absolute -left-3.5 top-0 bg-red-500 text-white text-xs font-bold w-7 h-7 rounded-full flex items-center justify-center shadow-[0_0_12px_rgba(239,68,68,0.35)]">{num}</span>
        <h3 className="text-white font-bold text-xl mb-3">{title}</h3>
        <div className="text-gray-400 text-[15px] leading-relaxed">{body}</div>
      </div>
    </Reveal>
  );
}

/* ─── MAIN PAGE ─── */
export default function KhoaHocPage() {
  const cd = useCountdown(PRICE_TIERS[0].ts);

  return (
    <main className="noise-overlay bg-[#060609] text-white min-h-screen overflow-x-hidden">

      {/* BG glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-60 left-1/2 -translate-x-1/2 w-[900px] h-[700px] rounded-full bg-emerald-500/[0.035] blur-[160px]" />
        <div className="absolute top-[40%] right-[-300px] w-[500px] h-[500px] rounded-full bg-teal-500/[0.025] blur-[140px]" />
        <div className="absolute bottom-[10%] left-[-200px] w-[400px] h-[400px] rounded-full bg-emerald-600/[0.02] blur-[120px]" />
      </div>

      <div className="relative max-w-[680px] mx-auto px-5 sm:px-6">

        {/* ═══ HERO ═══ */}
        <section className="pt-16 sm:pt-24 pb-16 text-center">
          <Reveal>
            <div className="inline-flex items-center gap-2 bg-emerald-500/[0.07] border border-emerald-500/20 rounded-full px-4 py-1.5 text-emerald-400 text-xs font-medium mb-8 uppercase tracking-[0.15em]">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              Đang mở đăng ký · Giá tăng {PRICE_TIERS[0].date}
            </div>
          </Reveal>

          <Reveal delay={100}>
            <h1 className="text-[2.5rem] sm:text-[3.25rem] md:text-[3.75rem] font-bold leading-[1.05] mb-5 tracking-tight">
              Xây Dựng{' '}
              <span className="relative inline-block">
                <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 bg-clip-text text-transparent bg-[length:200%] animate-gradient">
                  Hệ Thống Kiếm Tiền 24/7
                </span>
              </span>{' '}
              Với Vibe Coding
            </h1>
          </Reveal>

          <Reveal delay={200}>
            <p className="text-gray-400 text-lg sm:text-xl mb-10 max-w-lg mx-auto leading-relaxed" style={{ fontFamily: 'var(--font-body)' }}>
              Dành cho solopreneur muốn biến AI thành sản phẩm có người trả tiền
            </p>
          </Reveal>

          {/* Countdown */}
          <Reveal delay={300}>
            <div className="glass-card p-6 mb-8 inline-block w-full sm:w-auto">
              <p className="text-xs text-gray-500 uppercase tracking-[0.15em] mb-4 font-medium" style={{ fontFamily: 'var(--font-body)' }}>
                Giá tăng lên <span className="text-emerald-400 font-semibold">{PRICE_TIERS[0].price}</span> vào ngày {PRICE_TIERS[0].date}
              </p>
              <div className="flex items-start justify-center gap-2.5 sm:gap-4">
                <TimeBox v={cd.d} label="Ngày" />
                <span className="text-emerald-500/60 text-2xl font-bold mt-4 leading-none">:</span>
                <TimeBox v={cd.h} label="Giờ" />
                <span className="text-emerald-500/60 text-2xl font-bold mt-4 leading-none">:</span>
                <TimeBox v={cd.m} label="Phút" />
                <span className="text-emerald-500/60 text-2xl font-bold mt-4 leading-none">:</span>
                <TimeBox v={cd.s} label="Giây" />
              </div>
            </div>
          </Reveal>

          <Reveal delay={400}>
            <div className="flex flex-col items-center gap-3">
              <CTA size="lg" />
              <p className="text-gray-600 text-xs tracking-wide">Hôm nay chỉ 600.000đ · Không mua được giá này sau 20/4</p>
            </div>
          </Reveal>
        </section>

        <Divider />

        {/* ═══ HERO COPY ═══ */}
        <section className="pb-16 space-y-6">
          <Reveal>
            <p className="text-2xl sm:text-3xl font-bold text-white leading-snug">Bạn không thiếu ý tưởng.</p>
          </Reveal>
          <Reveal delay={80}>
            <p className="text-xl text-gray-300 font-medium">Bạn thiếu một thứ.</p>
          </Reveal>
          <Reveal delay={160}>
            <p className="text-lg text-gray-400 leading-relaxed" style={{ fontFamily: 'var(--font-body)' }}>Thứ khiến người ta <span className="text-white font-semibold">trả tiền</span> cho ý tưởng đó.</p>
          </Reveal>

          <Reveal delay={240}>
            <GlassCard className="p-5 sm:p-6">
              <p className="text-gray-500 text-xs mb-3 uppercase tracking-[0.15em] font-semibold" style={{ fontFamily: 'var(--font-body)' }}>Bạn có thể:</p>
              <div className="space-y-2.5">
                {['học AI', 'học tool', 'học no-code', 'học code', 'build rất nhanh'].map((x, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 flex-shrink-0" />
                    <span className="text-white font-semibold text-lg">{x}</span>
                  </div>
                ))}
              </div>
            </GlassCard>
          </Reveal>

          <Reveal>
            <div className="space-y-2">
              <p className="text-lg text-gray-400" style={{ fontFamily: 'var(--font-body)' }}>Nhưng nếu thứ bạn tạo ra <span className="text-white font-semibold">không ai mua…</span></p>
              <p className="text-xl font-bold text-white">thì tất cả vẫn chỉ là:</p>
              <p className="text-xl text-gray-500 italic font-medium pl-5 border-l-3 border-gray-700/60" style={{ borderLeftWidth: '3px' }}>một món đồ chơi công nghệ.</p>
            </div>
          </Reveal>

          <Reveal>
            <div className="border-l-[3px] border-emerald-500/50 pl-6 py-3 space-y-3">
              <p className="text-emerald-400 font-bold text-lg">Sự thật là…</p>
              <p className="text-gray-400 text-[15px]" style={{ fontFamily: 'var(--font-body)' }}>Tiền không đến từ việc bạn <em className="text-white not-italic font-semibold">build được gì</em>.</p>
              <div className="space-y-1.5">
                <p className="text-white font-semibold text-[15px]">Tiền đến từ:</p>
                {['bạn build cái gì', 'cho ai', 'giải quyết vấn đề nào', 'và bạn đóng gói nó ra sao để người khác muốn mua'].map((x, i) => (
                  <p key={i} className="text-emerald-300/90 text-[15px] flex items-start gap-2.5" style={{ fontFamily: 'var(--font-body)' }}>
                    <span className="text-emerald-500 font-medium flex-shrink-0 mt-0.5">→</span> {x}
                  </p>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="space-y-2 text-[15px] text-gray-400" style={{ fontFamily: 'var(--font-body)' }}>
              <p>Và đó là lý do hệ thống này tồn tại.</p>
              <p>Không phải để dạy bạn <span className="text-white font-semibold">&quot;vọc AI&quot;</span>. Mà để giúp bạn:</p>
            </div>
          </Reveal>

          <Reveal>
            <div className="bg-emerald-500/[0.05] border border-emerald-500/20 rounded-2xl p-5 sm:p-6 space-y-2">
              <p className="text-emerald-300/90 text-[15px] leading-relaxed" style={{ fontFamily: 'var(--font-body)' }}>→ dùng Vibe Coding như một đòn bẩy tạo ra sản phẩm có thể thương mại hóa</p>
              <p className="text-emerald-300/90 text-[15px] leading-relaxed" style={{ fontFamily: 'var(--font-body)' }}>→ và biến nó thành dòng tiền 24/7.</p>
            </div>
          </Reveal>
        </section>

        {/* ═══ BENEFITS ═══ */}
        <section className="pb-16">
          <Reveal>
            <div className="text-center mb-10">
              <Tag text="Bên trong hệ thống" />
              <h2 className="text-2xl sm:text-3xl font-bold">BẠN SẼ BIẾT CÁCH:</h2>
            </div>
          </Reveal>
          <div className="space-y-2.5">
            {[
              ['✓', 'Xóa mù Vibe Coding'],
              ['✓', 'Chọn idea có thể ra tiền'],
              ['✓', 'Thiết kế sản phẩm khiến người ta muốn mua'],
              ['✓', 'Build app / mini app / tool / phần mềm nhỏ bằng AI'],
              ['✓', 'Viết landing page và đóng gói offer để bán'],
              ['✓', 'Tạo hệ thống kiếm tiền đều hơn từ sản phẩm số'],
            ].map(([icon, text], i) => (
              <Reveal key={i} delay={i * 50}>
                <GlassCard className="flex items-center gap-4 px-5 py-4 cursor-default" glow>
                  <span className="text-emerald-400 font-bold text-sm flex-shrink-0 w-6 h-6 rounded-md bg-emerald-500/10 flex items-center justify-center">{icon}</span>
                  <span className="text-white font-medium text-[15px]">{text}</span>
                </GlassCard>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ═══ PRICE 1 ═══ */}
        <Reveal>
          <section className="pb-16">
            <div className="relative rounded-2xl overflow-hidden border border-emerald-500/20 shadow-[0_0_60px_rgba(16,185,129,0.06)]">
              <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/40 via-[#060609] to-[#060609]" />
              <div className="relative p-7 sm:p-9 text-center">
                <p className="text-gray-500 text-xs uppercase tracking-[0.2em] mb-2 font-medium" style={{ fontFamily: 'var(--font-body)' }}>GIÁ HÔM NAY</p>
                <p className="text-5xl sm:text-6xl font-bold text-emerald-400 mb-2 drop-shadow-[0_0_25px_rgba(16,185,129,0.45)]">600.000đ</p>
                <p className="text-gray-500 mb-6 text-[15px]" style={{ fontFamily: 'var(--font-body)' }}>Nhưng mức giá này không giữ mãi. Càng trì hoãn… học phí càng tăng.</p>
                <div className="bg-black/50 rounded-xl p-4 mb-6 text-left border border-white/[0.05]">
                  <p className="text-gray-600 text-[10px] uppercase tracking-[0.2em] mb-3 font-medium text-center">Các mốc tăng giá</p>
                  {PRICE_TIERS.map((t, i) => (
                    <div key={i} className="flex justify-between items-center py-2.5 border-b border-white/[0.04] last:border-0">
                      <span className="text-gray-400 text-[15px]">{t.date}</span>
                      <span className="font-bold text-white text-lg">{t.price}</span>
                    </div>
                  ))}
                </div>
                <CTA size="lg" />
                <p className="text-gray-600 text-xs mt-4" style={{ fontFamily: 'var(--font-body)' }}>Bạn vào sớm, bạn giữ giá tốt.</p>
              </div>
            </div>
          </section>
        </Reveal>

        <Divider />

        {/* ═══ HARD TRUTH ═══ */}
        <section className="pb-16">
          <Reveal>
            <div className="text-center mb-10">
              <Tag text="Một sự thật khó nghe" color="red" />
              <h2 className="text-2xl sm:text-3xl font-bold">RẤT NHIỀU NGƯỜI BẮT ĐẦU<br />VỚI MỘT HIỂU LẦM RẤT LỚN</h2>
            </div>
          </Reveal>

          <Reveal>
            <div className="space-y-4 mb-8 text-lg text-gray-400" style={{ fontFamily: 'var(--font-body)' }}>
              <p>Họ nghĩ rằng:</p>
              <div className="space-y-2 pl-1">
                {['biết AI là có lợi thế', 'build nhanh là sẽ có tiền', 'làm app là sẽ có người mua', 'có sản phẩm là sẽ bán được'].map((x, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-amber-500/50 text-xs">◆</span>
                    <span>{x}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal>
            <p className="text-white font-bold text-xl mb-3">Nghe có vẻ hợp lý. Nhưng thực tế?</p>
            <p className="text-lg text-gray-400 mb-5" style={{ fontFamily: 'var(--font-body)' }}>Rất nhiều người build xong… rồi không ai dùng.</p>
          </Reveal>

          <Reveal>
            <div className="bg-red-950/15 border border-red-500/15 rounded-2xl p-6 mb-8 space-y-2">
              <p className="text-white font-semibold text-lg mb-3">Và kết quả là gì?</p>
              {['mất thời gian', 'mất động lực', 'tiếp tục nhảy sang tool mới', 'tiếp tục thử idea mới', 'tiếp tục build thêm', 'và vẫn không có tiền'].map((x, i) => (
                <p key={i} className="text-red-400/70 text-[15px] flex items-center gap-2.5" style={{ fontFamily: 'var(--font-body)' }}>
                  <span className="text-red-500/60 text-sm">—</span> {x}
                </p>
              ))}
            </div>
          </Reveal>

          <Reveal>
            <p className="text-lg text-gray-400 mb-4" style={{ fontFamily: 'var(--font-body)' }}>Vấn đề không nằm ở việc bạn build chậm. Vấn đề nằm ở chỗ:</p>
            <div className="space-y-2.5 mb-8">
              {['bạn chọn sai idea', 'bạn build sai thứ', 'bạn đóng gói sai', 'bạn không biết bán', 'bạn không có hệ thống để đưa sản phẩm ra thị trường'].map((x, i) => (
                <div key={i} className="flex items-center gap-3 text-gray-300 text-lg">
                  <span className="text-red-400 font-medium">✗</span> {x}
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal>
            <GlassCard className="p-6 text-center">
              <p className="text-gray-400 text-[15px] mb-2" style={{ fontFamily: 'var(--font-body)' }}>Đó là lý do nhiều người:</p>
              <p className="text-white font-bold text-xl mb-1">biết AI rất nhiều</p>
              <p className="text-gray-500 text-lg" style={{ fontFamily: 'var(--font-body)' }}>nhưng vẫn không kiếm được tiền từ AI</p>
            </GlassCard>
          </Reveal>
        </section>

        <Divider />

        {/* ═══ VIBE CODING ═══ */}
        <section className="pb-16">
          <Reveal>
            <div className="text-center mb-10">
              <Tag text="Định nghĩa đúng" />
              <h2 className="text-2xl sm:text-3xl font-bold">VIBE CODING THẬT SỰ LÀ GÌ?</h2>
            </div>
          </Reveal>

          <Reveal>
            <div className="grid sm:grid-cols-2 gap-3 mb-6">
              <div className="bg-red-950/15 border border-red-500/15 rounded-2xl p-5">
                <p className="text-red-400 font-bold text-[10px] uppercase tracking-[0.2em] mb-4">❌ Không phải</p>
                {['học lập trình từ đầu', 'ngồi viết từng dòng code', 'trở thành developer chuyên nghiệp', 'build thứ ngầu rồi đăng Facebook'].map((x, i) => (
                  <p key={i} className="text-gray-500 text-[15px] py-1.5 flex items-center gap-2.5 border-b border-white/[0.03] last:border-0" style={{ fontFamily: 'var(--font-body)' }}>
                    <span className="text-red-500/50">✗</span> {x}
                  </p>
                ))}
              </div>
              <div className="bg-emerald-950/15 border border-emerald-500/20 rounded-2xl p-5">
                <p className="text-emerald-400 font-bold text-[10px] uppercase tracking-[0.2em] mb-4">✓ Mà là</p>
                {['dùng AI để tăng tốc quá trình tạo sản phẩm', 'tập trung vào thị trường và nhu cầu', 'chọn đúng cách đóng gói và bán', 'tạo tài sản số có thể bán được'].map((x, i) => (
                  <p key={i} className="text-emerald-300/80 text-[15px] py-1.5 flex items-center gap-2.5 border-b border-white/[0.03] last:border-0" style={{ fontFamily: 'var(--font-body)' }}>
                    <span className="text-emerald-500">✓</span> {x}
                  </p>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal>
            <GlassCard className="p-6 text-center">
              <p className="text-gray-400 text-[15px] mb-2" style={{ fontFamily: 'var(--font-body)' }}>Nói cách khác:</p>
              <p className="text-xl font-bold text-white mb-3">Vibe Coding không phải trò chơi công nghệ.</p>
              <p className="text-emerald-400 text-[15px] font-medium" style={{ fontFamily: 'var(--font-body)' }}>Nó là một cách nhanh hơn để tạo ra tài sản số có thể bán được.</p>
            </GlassCard>
          </Reveal>
        </section>

        <Divider />

        {/* ═══ 4 MISTAKES ═══ */}
        <section className="pb-16">
          <Reveal>
            <div className="text-center mb-12">
              <Tag text="Cẩn thận" color="red" />
              <h2 className="text-2xl sm:text-3xl font-bold">4 SAI LẦM PHỔ BIẾN NHẤT</h2>
            </div>
          </Reveal>

          <Mistake num="1" title="Build vì thấy hay"
            body={<div className="space-y-3">
              <p>Bạn thấy một app hay, một idea thú vị, người khác build cái gì đó trông rất ngầu. Thế là bạn làm theo. Nhưng bạn không hỏi:</p>
              <div className="space-y-1.5">
                {['ai thật sự cần thứ này?', 'họ đang đau ở đâu?', 'họ có trả tiền không?', 'mình bán nó bằng cách nào?'].map((x, i) => <p key={i} className="text-red-400/60 text-sm pl-3">— {x}</p>)}
              </div>
              <p className="text-white font-semibold text-lg">Kết quả? Build xong. Không ra tiền.</p>
            </div>}
          />
          <Mistake num="2" title="Quá mê công nghệ, quá ít nghĩ về sản phẩm"
            body={<div className="space-y-3">
              <p>Nhiều người dành hàng giờ để test prompt, chỉnh workflow, thêm tính năng. Nhưng không nghĩ đến:</p>
              <div className="space-y-1.5">
                {['giá trị cốt lõi là gì?', 'vì sao người ta phải mua?', 'hook của sản phẩm là gì?'].map((x, i) => <p key={i} className="text-red-400/60 text-sm pl-3">— {x}</p>)}
              </div>
              <p className="text-gray-300 text-[15px]">Bạn không cần sản phẩm phức tạp. Bạn cần một sản phẩm <span className="text-white font-semibold">đủ rõ và đủ đúng để người ta muốn mua.</span></p>
            </div>}
          />
          <Mistake num="3" title="Build xong mới nghĩ tới bán"
            body={<div className="space-y-3">
              <p>Đây là lỗi làm nhiều người kẹt hàng tháng. Họ đi theo thứ tự: build → sửa → thêm tính năng → rồi mới nghĩ tới chuyện bán. Và khi bán, họ mới nhận ra:</p>
              <div className="space-y-1.5">
                {['không biết viết gì trên landing page', 'không biết đóng gói offer', 'không biết lấy đơn đầu tiên từ đâu'].map((x, i) => <p key={i} className="text-red-400/60 text-sm pl-3">— {x}</p>)}
              </div>
            </div>}
          />
          <Mistake num="4" title="Không có hệ thống kiếm tiền"
            body={<div className="space-y-3">
              <p>Có sản phẩm chưa đủ. Bạn cần hệ thống: thu hút đúng người → khiến họ thấy giá trị → khiến họ muốn trả tiền → tiếp tục bán khi bạn không online.</p>
              <p className="text-white font-semibold text-lg">Nếu không có thứ đó… bạn chỉ đang sở hữu một sản phẩm nằm im.</p>
            </div>}
          />
        </section>

        <Divider />

        {/* ═══ SOLUTION ═══ */}
        <section className="pb-16">
          <Reveal>
            <div className="text-center mb-8">
              <Tag text="Giải pháp" />
              <h2 className="text-2xl sm:text-3xl font-bold mb-4">HỆ THỐNG KIẾM TIỀN 24/7<br />VỚI VIBE CODING</h2>
              <p className="text-gray-400 text-lg" style={{ fontFamily: 'var(--font-body)' }}>Đây là một hệ thống giúp bạn đi từ:</p>
            </div>
          </Reveal>

          <Reveal>
            <div className="flex flex-col items-center gap-0 mb-8">
              {['ý tưởng', 'sản phẩm', 'offer', 'landing page', 'marketing', 'đơn hàng', '💰 thu nhập đều hơn'].map((step, i, arr) => (
                <div key={i} className="flex flex-col items-center">
                  <div className={`px-6 py-2.5 rounded-full text-sm font-medium transition-all ${i === arr.length - 1 ? 'bg-emerald-500 text-black shadow-[0_0_25px_rgba(16,185,129,0.45)] font-bold text-base' : 'bg-white/[0.03] border border-white/[0.08] text-white hover:border-emerald-500/25'}`} style={{ fontFamily: 'var(--font-heading)' }}>
                    {step}
                  </div>
                  {i < arr.length - 1 && <div className="w-px h-5 bg-gradient-to-b from-emerald-500/35 to-transparent my-0.5" />}
                </div>
              ))}
            </div>
          </Reveal>

          <Reveal>
            <GlassCard className="p-6 text-center">
              <p className="text-gray-400 text-[15px] mb-2" style={{ fontFamily: 'var(--font-body)' }}>Mục tiêu cuối cùng không phải là <span className="text-white">&quot;biết thêm một kỹ năng mới&quot;</span></p>
              <p className="text-emerald-400 font-medium text-[15px]" style={{ fontFamily: 'var(--font-body)' }}>Mà là: có sản phẩm số có thể bán và cơ chế để nó tiếp tục tạo ra tiền</p>
            </GlassCard>
          </Reveal>
        </section>

        {/* ═══ MODULES ═══ */}
        <section className="pb-16">
          <Reveal>
            <div className="text-center mb-10">
              <Tag text="Nội dung chi tiết" />
              <h2 className="text-2xl sm:text-3xl font-bold">BÊN TRONG CÓ GÌ?</h2>
            </div>
          </Reveal>

          <div className="grid gap-4">
            <Module num="1" title="XÓA MÙ VIBE CODING"
              items={['Vibe Coding thật sự là gì & khác gì học code truyền thống', 'Khi nào nên / không nên dùng AI', 'Những tool nào thật sự đáng dùng vs những thứ khiến bạn rối', 'Không còn ở trạng thái thấy cái gì cũng muốn thử']}
              results={['→ bạn ngừng mò mẫm', '→ bạn có bản đồ rõ ràng', '→ biết dùng AI thế nào để đi nhanh hơn']}
            />
            <Module num="2" title="TƯ DUY CHỌN IDEA CÓ THỂ RA TIỀN"
              items={['Nhìn ra vấn đề đủ đau để người ta trả tiền', 'Tìm nhu cầu thật thay vì đoán mò', 'Chọn ý tưởng có khả năng thương mại hóa cao', 'Biết thứ nào đáng làm trước, thứ nào nên bỏ']}
              results={['→ không còn build theo hứng', '→ biết chọn đúng thứ đáng build', '→ giảm rất nhiều thời gian làm sai']}
            />
            <Module num="3" title="THIẾT KẾ SẢN PHẨM KHIẾN NGƯỜI TA MUỐN MUA"
              items={['Biến ý tưởng thô thành offer rõ ràng', 'Biến tool bình thường thành sản phẩm có giá trị thương mại', 'Làm cho người xem hiểu ngay: "cái này dành cho mình"', 'Tăng cảm giác đáng mua ngay từ cách trình bày']}
              results={['→ sản phẩm không còn mơ hồ', '→ người khác nhìn vào hiểu ngay', '→ tăng khả năng có khách trả tiền']}
            />
            <Module num="4" title="BUILD APP / MINI APP / TOOL BẰNG AI"
              items={['App nhỏ giải quyết một vấn đề cụ thể', 'Mini SaaS, automation tool, AI app', 'Build theo mục tiêu: bán được, test được, ra thị trường được', 'Có phản hồi thật và tiền thật']}
              results={['→ bạn có sản phẩm thật', '→ không còn kẹt ở mức ý tưởng', '→ có thứ để bắt đầu bán ngay']}
            />
            <Module num="5" title="LANDING PAGE, OFFER VÀ THÔNG ĐIỆP BÁN HÀNG"
              items={['Cách viết landing page chuyển đổi', 'Cách đóng gói offer và trình bày giá trị rõ ràng', 'Cách dùng headline, hook, promise đúng cách', 'Làm cho sản phẩm nhìn "đáng tiền" hơn']}
              results={['→ biết cách đưa sản phẩm ra thị trường', '→ không còn để sản phẩm tự chết vì thông điệp yếu']}
            />
            <Module num="6" title='MARKETING & BÁN HÀNG ĐỂ TẠO THU NHẬP ĐỀU'
              items={['Cách dùng content để kéo traffic', 'Cách đơn giản hóa hành trình mua hàng', 'Tạo cơ chế bán hàng ngay cả khi không online', 'Xây flow kiếm tiền gọn hơn, nhẹ hơn, dễ lặp lại hơn']}
              results={['→ bạn biết cách bán', '→ không còn phụ thuộc thao tác thủ công', '→ cơ hội tạo ra thu nhập đều hơn']}
            />
          </div>
        </section>

        <Divider />

        {/* ═══ AFTER RESULTS ═══ */}
        <section className="pb-16">
          <Reveal>
            <div className="text-center mb-10">
              <Tag text="Kết quả" />
              <h2 className="text-2xl sm:text-3xl font-bold">SAU KHI LÀM ĐÚNG,<br />ĐIỀU GÌ XẢY RA?</h2>
            </div>
          </Reveal>

          <Reveal>
            <div className="grid sm:grid-cols-2 gap-3 mb-5">
              <div className="bg-red-950/10 border border-red-500/15 rounded-2xl p-5">
                <p className="text-red-400 font-bold text-[10px] uppercase tracking-[0.2em] mb-4">Bạn không còn</p>
                {['bán thời gian để kiếm tiền', 'phụ thuộc hoàn toàn vào client', 'nhận job lẻ để có dòng tiền', 'build xong rồi bỏ', 'nhảy từ tool này sang tool khác'].map((x, i) => (
                  <p key={i} className="text-gray-500 text-[15px] py-1.5 flex items-center gap-2.5 border-b border-white/[0.03] last:border-0" style={{ fontFamily: 'var(--font-body)' }}>
                    <span className="text-red-500/50 text-xs">✗</span> {x}
                  </p>
                ))}
              </div>
              <div className="bg-emerald-950/15 border border-emerald-500/20 rounded-2xl p-5">
                <p className="text-emerald-400 font-bold text-[10px] uppercase tracking-[0.2em] mb-4">Thay vào đó bạn có</p>
                {['một sản phẩm', 'một offer rõ ràng', 'một landing page chuyển đổi', 'một cách bán hiệu quả', 'một cơ chế tạo tiền 24/7', 'tài sản số tạo dòng tiền lặp lại'].map((x, i) => (
                  <p key={i} className="text-emerald-300/80 text-[15px] py-1.5 flex items-center gap-2.5 border-b border-white/[0.03] last:border-0" style={{ fontFamily: 'var(--font-body)' }}>
                    <span className="text-emerald-500 font-medium">✓</span> {x}
                  </p>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal>
            <GlassCard className="p-6 text-center">
              <p className="text-gray-400 text-[15px] mb-4" style={{ fontFamily: 'var(--font-body)' }}>Đó chính là khác biệt giữa:</p>
              <p className="text-gray-500 font-semibold text-lg mb-1.5">người biết dùng AI</p>
              <p className="text-gray-600 text-sm mb-2">và</p>
              <p className="text-emerald-400 font-bold text-2xl">người biết biến AI thành tiền</p>
            </GlassCard>
          </Reveal>
        </section>

        <Divider />

        {/* ═══ FOR WHO ═══ */}
        <section className="pb-16">
          <Reveal>
            <div className="text-center mb-10">
              <Tag text="Đối tượng" />
              <h2 className="text-2xl sm:text-3xl font-bold">HỆ THỐNG NÀY DÀNH CHO AI?</h2>
            </div>
          </Reveal>

          <Reveal>
            <div className="grid sm:grid-cols-2 gap-3 mb-5">
              <div className="bg-emerald-950/15 border border-emerald-500/20 rounded-2xl p-6">
                <p className="text-emerald-400 font-bold text-xs uppercase tracking-[0.15em] mb-4">✓ Phù hợp nếu bạn</p>
                {['là solopreneur', 'muốn có sản phẩm số của riêng mình', 'đang làm freelance nhưng muốn thoát cảnh đổi thời gian lấy tiền', 'đã biết AI nhưng chưa biết kiếm tiền từ AI', 'muốn build app, tool để bán', 'muốn có nguồn thu chạy khi không online'].map((x, i) => (
                  <p key={i} className="text-emerald-300/80 text-[15px] py-1.5 flex items-start gap-2.5 border-b border-emerald-500/[0.08] last:border-0" style={{ fontFamily: 'var(--font-body)' }}>
                    <span className="mt-0.5 flex-shrink-0 text-emerald-500">→</span> {x}
                  </p>
                ))}
              </div>
              <div className="bg-red-950/10 border border-red-500/15 rounded-2xl p-6">
                <p className="text-red-400 font-bold text-xs uppercase tracking-[0.15em] mb-4">✗ Không phù hợp nếu</p>
                {['chỉ muốn học cho biết', 'thích xem nhưng không làm', 'không có ý định tạo sản phẩm', 'không muốn bán bất cứ thứ gì', 'chỉ thích vọc công nghệ cho vui'].map((x, i) => (
                  <p key={i} className="text-gray-500 text-[15px] py-1.5 flex items-center gap-2.5 border-b border-white/[0.03] last:border-0" style={{ fontFamily: 'var(--font-body)' }}>
                    <span className="text-gray-700">—</span> {x}
                  </p>
                ))}
              </div>
            </div>
          </Reveal>

          <Reveal>
            <GlassCard className="p-5 text-center">
              <p className="text-gray-400 text-[15px]" style={{ fontFamily: 'var(--font-body)' }}>Vì nói thẳng: <span className="text-white font-semibold">nếu bạn không build, bạn sẽ không có gì để bán.</span></p>
              <p className="text-gray-500 mt-1.5 text-sm" style={{ fontFamily: 'var(--font-body)' }}>Và nếu bạn build mà không bán, bạn cũng chưa tạo ra tiền.</p>
            </GlassCard>
          </Reveal>
        </section>

        <Divider />

        {/* ═══ AUTHOR ═══ */}
        <section className="pb-16">
          <Reveal>
            <div className="text-center mb-10">
              <Tag text="Người đứng sau" />
              <h2 className="text-2xl sm:text-3xl font-bold">AI ĐÃ TẠO RA HỆ THỐNG NÀY?</h2>
            </div>
          </Reveal>

          <Reveal>
            <GlassCard className="p-6 sm:p-8" glow>
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-7 mb-6">
                <div className="relative flex-shrink-0">
                  <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-xl scale-110" />
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full ring-2 ring-emerald-500/40 overflow-hidden shadow-[0_0_30px_rgba(16,185,129,0.25)]">
                    <img
                      src="/vuong-duy-dinh.jpg"
                      alt="Vương Duy Định - Founder AiFunel"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="absolute -bottom-0.5 -right-0.5 w-7 h-7 bg-emerald-500 rounded-full flex items-center justify-center text-black text-xs font-bold shadow-[0_0_10px_rgba(16,185,129,0.5)]">✓</div>
                </div>
                <div className="text-center sm:text-left">
                  <h3 className="text-white font-bold text-xl sm:text-2xl">Vương Duy Định</h3>
                  <p className="text-emerald-400 text-sm mt-0.5 font-medium" style={{ fontFamily: 'var(--font-body)' }}>Solopreneur · Founder AiFunel.com</p>
                  <div className="flex items-center justify-center sm:justify-start gap-2 mt-2.5">
                    <span className="text-[10px] px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full text-emerald-400 font-medium">6 năm kinh nghiệm</span>
                    <span className="text-[10px] px-2.5 py-1 bg-white/[0.04] border border-white/[0.08] rounded-full text-gray-400 font-medium">9 chữ số/tháng</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 mb-6">
                {['6 năm làm solopreneur', '4 năm bán phần mềm', 'Đã xây được dòng tiền 9 chữ số mỗi tháng', 'Founder của AiFunel.com', 'Đứng sau nhiều phần mềm AI làm video bán chạy'].map((x, i) => (
                  <p key={i} className="flex items-center gap-3 text-gray-300 text-[15px]" style={{ fontFamily: 'var(--font-body)' }}>
                    <span className="text-emerald-400 font-medium">✓</span> {x}
                  </p>
                ))}
              </div>

              <div className="bg-emerald-950/15 border border-emerald-500/15 rounded-xl p-4">
                <p className="text-gray-400 mb-2 text-sm" style={{ fontFamily: 'var(--font-body)' }}>Điều tôi nhận ra là:</p>
                <p className="text-white font-semibold text-lg mb-2">Thứ tạo ra tiền không phải là code. Cũng không phải tool.</p>
                <p className="text-emerald-400 text-sm" style={{ fontFamily: 'var(--font-body)' }}>Mà là: sản phẩm đúng · đóng gói đúng · thông điệp đúng · hệ thống bán hàng đúng</p>
              </div>
            </GlassCard>
          </Reveal>
        </section>

        <Divider />

        {/* ═══ PRICE 2 ═══ */}
        <Reveal>
          <section className="pb-16">
            <div className="text-center mb-6">
              <Tag text="Giá sản phẩm" />
              <h2 className="text-2xl sm:text-3xl font-bold">GIÁ SẢN PHẨM</h2>
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-emerald-500/20 shadow-[0_0_60px_rgba(16,185,129,0.06)]">
              <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/35 via-[#060609] to-[#060609]" />
              <div className="relative p-7 sm:p-9">
                <div className="text-center mb-6">
                  <p className="text-gray-500 text-xs uppercase tracking-[0.2em] mb-2" style={{ fontFamily: 'var(--font-body)' }}>Hôm nay</p>
                  <p className="text-6xl sm:text-7xl font-bold text-emerald-400 drop-shadow-[0_0_35px_rgba(16,185,129,0.5)]">600K</p>
                  <p className="text-gray-500 text-[15px] mt-2" style={{ fontFamily: 'var(--font-body)' }}>Đây không phải chi phí cho &quot;kiến thức&quot;.</p>
                </div>

                <div className="bg-black/40 rounded-xl p-4 mb-6 border border-white/[0.04]">
                  <p className="text-gray-400 text-sm mb-3" style={{ fontFamily: 'var(--font-body)' }}>Đây là số tiền để bạn:</p>
                  {['ngừng mò mẫm', 'ngừng build sai', 'ngừng mất thời gian vào thứ không ai mua', 'bắt đầu đi đúng hướng để tạo ra sản phẩm có doanh thu'].map((x, i) => (
                    <p key={i} className="text-emerald-300/80 text-[15px] py-1" style={{ fontFamily: 'var(--font-body)' }}>✓ {x}</p>
                  ))}
                </div>

                <div className="bg-black/30 rounded-xl p-4 mb-6 border border-white/[0.04]">
                  <p className="text-gray-600 text-[10px] uppercase tracking-[0.2em] mb-3 font-medium text-center">Lộ trình tăng giá</p>
                  {PRICE_TIERS.map((t, i) => (
                    <div key={i} className="flex justify-between items-center py-2 border-b border-white/[0.04] last:border-0">
                      <span className="text-gray-400 text-[15px]">{t.date}</span>
                      <span className="font-bold text-white text-lg">{t.price}</span>
                    </div>
                  ))}
                </div>

                <div className="text-center">
                  <CTA size="lg" />
                  <p className="text-gray-600 text-xs mt-3" style={{ fontFamily: 'var(--font-body)' }}>Một lần build sai có thể làm bạn mất vài tháng</p>
                </div>
              </div>
            </div>
          </section>
        </Reveal>

        {/* ═══ FOMO ═══ */}
        <Reveal>
          <section className="pb-16">
            <div className="border border-amber-500/15 bg-amber-950/[0.07] rounded-2xl p-6 sm:p-8">
              <div className="text-center mb-6">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-amber-400 border border-amber-500/25 bg-amber-500/[0.07] rounded-full px-3 py-1 inline-block mb-4">⚠ Lưu ý quan trọng</span>
                <h2 className="text-xl sm:text-2xl font-bold">MỨC GIÁ HÔM NAY<br />KHÔNG PHẢI MỨC GIÁ MÃI MÃI</h2>
              </div>

              <p className="text-gray-400 text-[15px] text-center mb-5" style={{ fontFamily: 'var(--font-body)' }}>Có một sai lầm rất nhiều người hay mắc. Họ đọc xong, thấy hợp lý, rồi nghĩ:</p>

              <div className="bg-black/30 rounded-xl p-4 mb-6 space-y-1.5 border border-white/[0.04]">
                {['"để mai tính"', '"để tuần sau học"', '"để rảnh hơn rồi vào"', '"để xem thêm vài video nữa"'].map((x, i) => (
                  <p key={i} className="text-gray-500 text-sm italic" style={{ fontFamily: 'var(--font-body)' }}>{x}</p>
                ))}
              </div>

              <p className="text-white text-center font-bold text-xl mb-2">Và rồi… họ quay lại với mức giá cao hơn.</p>
              <p className="text-gray-500 text-center text-sm mb-6" style={{ fontFamily: 'var(--font-body)' }}>Không phải vì trò đếm ngược cho vui. Mà vì người vào sớm phải được hưởng mức giá tốt nhất.</p>

              <div className="bg-black/30 rounded-xl p-4 mb-6 border border-white/[0.04]">
                {PRICE_TIERS.map((t, i) => (
                  <div key={i} className="flex justify-between items-center py-2 border-b border-white/[0.04] last:border-0">
                    <span className="text-amber-400 text-[15px] font-medium">{t.date}</span>
                    <span className="font-bold text-white text-lg">{t.price}</span>
                  </div>
                ))}
              </div>

              <p className="text-gray-400 text-[15px] text-center mb-6" style={{ fontFamily: 'var(--font-body)' }}>Nếu bạn đã đọc tới đây… thứ còn thiếu không phải là thêm thông tin. Mà là <span className="text-white font-semibold">quyết định.</span></p>
              <div className="text-center">
                <CTA label="GIỮ GIÁ 600K NGAY HÔM NAY" size="lg" />
              </div>
            </div>
          </section>
        </Reveal>

        <Divider />

        {/* ═══ FAQ ═══ */}
        <section className="pb-16">
          <Reveal>
            <div className="text-center mb-10">
              <Tag text="Hỏi đáp" />
              <h2 className="text-2xl sm:text-3xl font-bold">CÂU HỎI THƯỜNG GẶP</h2>
            </div>
          </Reveal>

          <div className="space-y-2.5">
            {[
              { q: 'Tôi không biết code, có học được không?', a: 'Có. Hệ thống này không dành cho developer. Bạn không cần background kỹ thuật quá mạnh để bắt đầu. Điểm mấu chốt là tư duy, không phải code.' },
              { q: 'Tôi chưa từng bán phần mềm, có phù hợp không?', a: 'Có. Nếu bạn là solopreneur và muốn có sản phẩm số đầu tiên, đây chính là thứ phù hợp. Bạn không cần kinh nghiệm bán phần mềm từ trước.' },
              { q: 'Tôi đã biết AI rồi, học cái này có bị cơ bản quá không?', a: 'Không. Vấn đề của đa số không phải là "chưa biết AI". Vấn đề là chưa biết chọn đúng idea, chưa biết đóng gói, chưa biết bán, chưa biết biến sản phẩm thành dòng tiền. Nếu bạn đang kẹt ở đó, hệ thống này vẫn dành cho bạn.' },
              { q: 'Tôi sợ học xong vẫn không bán được thì sao?', a: 'Không ai bán thay bạn được. Nhưng hệ thống này sẽ giúp bạn tránh những lỗi khiến đa số người build mãi không ra tiền: chọn sai thứ, build sai cách, đóng gói sai, và không có cơ chế bán.' },
              { q: 'Hệ thống này có phù hợp với người đang làm freelance không?', a: 'Rất phù hợp. Bạn đã quen làm việc với khách hàng. Bước tiếp theo hợp lý là xây sản phẩm của riêng mình để thoát cảnh bán thời gian.' },
              { q: 'Tôi có cần phải giỏi công nghệ mới làm được không?', a: 'Không. Bạn cần tư duy đúng trước. Tool chỉ giúp bạn đi nhanh hơn. Nếu tư duy đúng, bạn sẽ biết dùng AI như đòn bẩy.' },
            ].map((item, i) => (
              <Reveal key={i} delay={i * 40}>
                <FAQ q={item.q} a={item.a} />
              </Reveal>
            ))}
          </div>
        </section>

        <Divider />

        {/* ═══ CTA SECTION ═══ */}
        <section className="pb-16">
          <Reveal>
            <div className="text-center mb-8">
              <Tag text="Quyết định" />
              <h2 className="text-2xl sm:text-3xl font-bold mb-5">Nếu bạn muốn:</h2>
              <div className="space-y-2.5 mb-8 text-left max-w-md mx-auto">
                {['tạo sản phẩm đầu tiên', 'có người trả tiền cho nó', 'build nhanh hơn bằng AI', 'ngừng bán thời gian để kiếm tiền', 'bắt đầu xây một tài sản số tạo ra dòng tiền'].map((x, i) => (
                  <p key={i} className="text-emerald-300/90 flex items-center gap-3 text-lg" style={{ fontFamily: 'var(--font-body)' }}>
                    <span className="text-emerald-500 font-medium">→</span> {x}
                  </p>
                ))}
              </div>
              <p className="text-white font-bold text-xl mb-1.5">thì đây là thứ bạn nên vào NGAY bây giờ.</p>
              <p className="text-gray-500 text-[15px] mb-8" style={{ fontFamily: 'var(--font-body)' }}>Không phải tuần sau. Không phải khi rảnh hơn.</p>
            </div>
          </Reveal>

          <Reveal>
            <div className="glass-card p-4 mb-8 text-center w-full">
              {PRICE_TIERS.map((t, i) => (
                <p key={i} className="text-gray-500 text-[15px] py-0.5">{t.date}: <span className="text-white font-bold">{t.price}</span></p>
              ))}
            </div>
          </Reveal>

          <Reveal>
            <div className="flex flex-col items-center gap-3">
              <CTA size="lg" />
              <p className="text-gray-600 text-xs" style={{ fontFamily: 'var(--font-body)' }}>Bạn vào sớm, bạn giữ giá tốt.</p>
            </div>
          </Reveal>
        </section>

        {/* ═══ FINAL ═══ */}
        <Reveal>
          <section className="pb-20 text-center border-t border-white/[0.04] pt-16">
            <p className="text-gray-500 text-xl mb-2" style={{ fontFamily: 'var(--font-body)' }}>Biết AI là một chuyện.</p>
            <p className="text-white text-3xl sm:text-4xl font-bold mb-1.5">Biến AI thành tiền…</p>
            <p className="text-gray-500 text-xl mb-10" style={{ fontFamily: 'var(--font-body)' }}>mới là chuyện đáng nói.</p>

            <div className="relative rounded-2xl overflow-hidden border border-emerald-500/20 mb-6 shadow-[0_0_60px_rgba(16,185,129,0.08)]">
              <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/35 to-[#060609]" />
              <div className="relative p-8">
                <p className="text-6xl sm:text-7xl font-bold text-emerald-400 mb-2 drop-shadow-[0_0_35px_rgba(16,185,129,0.5)]">600K</p>
                <p className="text-gray-500 text-sm mb-1.5" style={{ fontFamily: 'var(--font-body)' }}>Cùng một hệ thống · Cùng một nội dung</p>
                <p className="text-gray-400 text-lg mb-6" style={{ fontFamily: 'var(--font-body)' }}>Khác nhau ở một thứ: <span className="text-white font-semibold">bạn quyết định sớm hay muộn.</span></p>
                <div className="flex flex-col items-center">
                  <CTA label="ĐĂNG KÝ NGAY" size="lg" />
                </div>
              </div>
            </div>

            <p className="text-gray-700 text-xs" style={{ fontFamily: 'var(--font-body)' }}>© 2026 AiFunel.com · Vương Duy Định</p>
          </section>
        </Reveal>

      </div>
    </main>
  );
}
