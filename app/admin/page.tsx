'use client';

import { useState, useEffect, useCallback, ReactNode } from 'react';

/* ─── TYPES ─── */
type Product  = { id: number; name: string; description: string; price: number; quantity: number; created_at: string };
type Customer = { id: number; name: string; phone: string; zalo: string; email: string; registered_at: string };
type Order    = { id: number; customer_id: number; customer_name: string; product_id: number; product_name: string; amount: number; status: string; note: string; created_at: string };
type TabKey   = 'products' | 'customers' | 'orders';

/* ─── HELPERS ─── */
const fmtCurrency = (n: number) => n ? n.toLocaleString('vi-VN') + 'đ' : '0đ';
const fmtDate = (s: string) => s ? new Date(s).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  pending:   { label: 'Chờ TT',   cls: 'bg-amber-500/15 text-amber-300 border-amber-500/25' },
  paid:      { label: 'Đã TT',    cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25' },
  cancelled: { label: 'Hủy',      cls: 'bg-red-500/15 text-red-300 border-red-500/25' },
  delivered: { label: 'Đã giao',  cls: 'bg-blue-500/15 text-blue-300 border-blue-500/25' },
};

/* Safe fetch helper — never throws */
async function safeFetch(url: string, opts?: RequestInit): Promise<any> {
  try {
    const r = await fetch(url, opts);
    if (!r.ok) return null;
    const text = await r.text();
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/* ─── ATOMS ─── */
function Badge({ status }: { status: string }) {
  const s = STATUS_MAP[status] || { label: status, cls: 'bg-gray-500/15 text-gray-300 border-gray-500/25' };
  return <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${s.cls}`}>{s.label}</span>;
}

function ModalWrap({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#0e1117] border border-white/[0.1] rounded-2xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-white/[0.07] sticky top-0 bg-[#0e1117]">
          <h3 className="font-bold text-white text-lg">{title}</h3>
          <button onClick={onClose} className="w-8 h-8 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-gray-400 flex items-center justify-center text-xl transition">×</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function Inp({ label, value, onChange, type = 'text', placeholder = '', required = false }: { label: string; value: string | number; onChange: (v: string) => void; type?: string; placeholder?: string; required?: boolean }) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-gray-400 mb-1.5">{label}{required && <span className="text-red-400 ml-1">*</span>}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} required={required}
        className="w-full bg-white/[0.04] border border-white/[0.1] rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500/40 transition" />
    </div>
  );
}

function Sel({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div className="mb-4">
      <label className="block text-sm font-semibold text-gray-400 mb-1.5">{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)}
        className="w-full bg-[#181f2a] border border-white/[0.1] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition">
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function Btn({ onClick, variant = 'ghost', children, disabled = false }: { onClick?: () => void; variant?: 'primary' | 'danger' | 'ghost'; children: ReactNode; disabled?: boolean }) {
  const cls = { primary: 'bg-emerald-500 hover:bg-emerald-400 text-black font-bold', danger: 'bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/20', ghost: 'bg-white/[0.05] hover:bg-white/[0.10] text-gray-300 border border-white/[0.08]' }[variant];
  return <button onClick={onClick} disabled={disabled} className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm transition-all disabled:opacity-40 disabled:cursor-not-allowed ${cls}`}>{children}</button>;
}

function StatCard({ label, value, color = 'emerald' }: { label: string; value: string | number; color?: string }) {
  const c = { blue: 'text-blue-400', amber: 'text-amber-400', red: 'text-red-400', emerald: 'text-emerald-400' }[color] || 'text-emerald-400';
  return (
    <div className="bg-white/[0.03] border border-white/[0.07] rounded-2xl px-5 py-4">
      <p className="text-gray-500 text-xs uppercase tracking-widest mb-1 font-semibold">{label}</p>
      <p className={`font-black text-2xl ${c}`}>{value}</p>
    </div>
  );
}

function Empty({ icon, text }: { icon: string; text: string }) {
  return <div className="text-center py-16 text-gray-600"><div className="text-4xl mb-3">{icon}</div><p>{text}</p></div>;
}

function ErrBox({ msg }: { msg: string }) {
  return (
    <div className="bg-red-500/[0.07] border border-red-500/20 rounded-2xl p-5 text-center">
      <p className="text-red-400 font-semibold mb-1">⚠️ Không thể tải dữ liệu</p>
      <p className="text-gray-500 text-sm">{msg}</p>
      <p className="text-gray-600 text-xs mt-3">Database chưa được khởi tạo. Mở <a href="/api/seed" target="_blank" className="text-emerald-400 underline">/api/seed</a> để khởi tạo, rồi tải lại trang.</p>
    </div>
  );
}

/* ─── PRODUCTS TAB ─── */
function ProductsTab() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [form, setForm] = useState({ id: 0, name: '', description: '', price: '', quantity: '' });

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    const data = await safeFetch('/api/products');
    if (Array.isArray(data)) { setItems(data); setError(false); }
    else setError(true);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm({ id: 0, name: '', description: '', price: '', quantity: '999' }); setModal('add'); };
  const openEdit = (p: Product) => { setForm({ id: p.id, name: p.name, description: p.description, price: String(p.price), quantity: String(p.quantity) }); setModal('edit'); };

  const save = async () => {
    const payload = { ...form, price: Number(form.price), quantity: Number(form.quantity) };
    await safeFetch('/api/products', { method: modal === 'add' ? 'POST' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    setModal(null); load();
  };

  const del = async (id: number) => {
    if (!confirm('Xóa sản phẩm này?')) return;
    await safeFetch('/api/products', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    load();
  };

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <StatCard label="Sản phẩm" value={items.length} />
        <StatCard label="Tồn kho" value={items.reduce((s, p) => s + p.quantity, 0)} color="blue" />
        <StatCard label="Giá trị" value={fmtCurrency(items.reduce((s, p) => s + p.price * p.quantity, 0))} color="amber" />
        <StatCard label="Hết hàng" value={items.filter(p => p.quantity === 0).length} color="red" />
      </div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-white text-base">Danh sách sản phẩm</h3>
        <Btn variant="primary" onClick={openAdd}>+ Thêm sản phẩm</Btn>
      </div>
      {loading ? <div className="text-center py-10 text-gray-600 animate-pulse">Đang tải...</div>
        : error ? <ErrBox msg="Không thể kết nối cơ sở dữ liệu" />
        : items.length === 0 ? <Empty icon="📦" text="Chưa có sản phẩm nào" />
        : (
          <div className="space-y-2">
            {items.map(p => (
              <div key={p.id} className="bg-white/[0.03] border border-white/[0.07] rounded-2xl flex flex-col sm:flex-row sm:items-center gap-3 p-4 hover:border-white/[0.12] transition-colors">
                <div className="flex-1">
                  <p className="text-white font-bold text-base">{p.name}</p>
                  <p className="text-gray-500 text-sm mt-0.5 line-clamp-1">{p.description}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="text-emerald-400 font-black">{fmtCurrency(p.price)}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-lg font-semibold ${p.quantity > 0 ? 'bg-emerald-500/15 text-emerald-400' : 'bg-red-500/15 text-red-400'}`}>Còn: {p.quantity}</span>
                    <span className="text-gray-600 text-xs">{fmtDate(p.created_at)}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Btn onClick={() => openEdit(p)}>✏️ Sửa</Btn>
                  <Btn variant="danger" onClick={() => del(p.id)}>🗑️</Btn>
                </div>
              </div>
            ))}
          </div>
        )}
      {modal && (
        <ModalWrap title={modal === 'add' ? 'Thêm sản phẩm' : 'Sửa sản phẩm'} onClose={() => setModal(null)}>
          <Inp label="Tên sản phẩm" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} required />
          <Inp label="Mô tả" value={form.description} onChange={v => setForm(f => ({ ...f, description: v }))} placeholder="Mô tả ngắn..." />
          <Inp label="Giá (VNĐ)" type="number" value={form.price} onChange={v => setForm(f => ({ ...f, price: v }))} required />
          <Inp label="Số lượng" type="number" value={form.quantity} onChange={v => setForm(f => ({ ...f, quantity: v }))} required />
          <div className="flex gap-2 pt-2">
            <Btn variant="ghost" onClick={() => setModal(null)}>Hủy</Btn>
            <Btn variant="primary" onClick={save} disabled={!form.name || !form.price}>💾 Lưu</Btn>
          </div>
        </ModalWrap>
      )}
    </>
  );
}

/* ─── CUSTOMERS TAB ─── */
function CustomersTab() {
  const [items, setItems] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [form, setForm] = useState({ id: 0, name: '', phone: '', zalo: '', email: '' });
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    const data = await safeFetch('/api/customers');
    if (Array.isArray(data)) { setItems(data); setError(false); }
    else setError(true);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm({ id: 0, name: '', phone: '', zalo: '', email: '' }); setModal('add'); };
  const openEdit = (c: Customer) => { setForm({ id: c.id, name: c.name, phone: c.phone, zalo: c.zalo, email: c.email }); setModal('edit'); };

  const save = async () => {
    await safeFetch('/api/customers', { method: modal === 'add' ? 'POST' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
    setModal(null); load();
  };

  const del = async (id: number) => {
    if (!confirm('Xóa khách hàng?')) return;
    await safeFetch('/api/customers', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    load();
  };

  const filtered = items.filter(c => !search || c.name.toLowerCase().includes(search.toLowerCase()) || c.phone?.includes(search));

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
        <StatCard label="Tổng KH" value={items.length} />
        <StatCard label="Tháng này" value={items.filter(c => new Date(c.registered_at).getMonth() === new Date().getMonth()).length} color="blue" />
        <StatCard label="Hôm nay" value={items.filter(c => new Date(c.registered_at).toDateString() === new Date().toDateString()).length} color="amber" />
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between mb-4">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 Tìm theo tên, SĐT..."
          className="bg-white/[0.04] border border-white/[0.1] rounded-xl px-4 py-2.5 text-white text-sm placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition w-full sm:w-64" />
        <Btn variant="primary" onClick={openAdd}>+ Thêm khách hàng</Btn>
      </div>
      {loading ? <div className="text-center py-10 text-gray-600 animate-pulse">Đang tải...</div>
        : error ? <ErrBox msg="Không thể kết nối cơ sở dữ liệu" />
        : filtered.length === 0 ? <Empty icon="👥" text={search ? 'Không tìm thấy' : 'Chưa có khách hàng'} />
        : (
          <div className="space-y-2">
            {filtered.map(c => (
              <div key={c.id} className="bg-white/[0.03] border border-white/[0.07] rounded-2xl flex flex-col sm:flex-row sm:items-center gap-3 p-4 hover:border-white/[0.12] transition-colors">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400 font-black text-sm flex-shrink-0">{c.name.charAt(0).toUpperCase()}</div>
                <div className="flex-1">
                  <p className="text-white font-bold">{c.name}</p>
                  <div className="flex flex-wrap items-center gap-3 mt-1">
                    {c.phone && <span className="text-gray-400 text-sm">📞 {c.phone}</span>}
                    {c.zalo && <span className="text-blue-400 text-sm">💬 {c.zalo}</span>}
                    {c.email && <span className="text-gray-500 text-sm">✉️ {c.email}</span>}
                    <span className="text-gray-600 text-xs">{fmtDate(c.registered_at)}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Btn onClick={() => openEdit(c)}>✏️</Btn>
                  <Btn variant="danger" onClick={() => del(c.id)}>🗑️</Btn>
                </div>
              </div>
            ))}
          </div>
        )}
      {modal && (
        <ModalWrap title={modal === 'add' ? 'Thêm khách hàng' : 'Sửa khách hàng'} onClose={() => setModal(null)}>
          <Inp label="Họ và tên" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} required />
          <Inp label="Số điện thoại" type="tel" value={form.phone} onChange={v => setForm(f => ({ ...f, phone: v }))} />
          <Inp label="Zalo" value={form.zalo} onChange={v => setForm(f => ({ ...f, zalo: v }))} placeholder="SĐT Zalo..." />
          <Inp label="Email" type="email" value={form.email} onChange={v => setForm(f => ({ ...f, email: v }))} />
          <div className="flex gap-2 pt-2">
            <Btn variant="ghost" onClick={() => setModal(null)}>Hủy</Btn>
            <Btn variant="primary" onClick={save} disabled={!form.name}>💾 Lưu</Btn>
          </div>
        </ModalWrap>
      )}
    </>
  );
}

/* ─── ORDERS TAB ─── */
function OrdersTab() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [modal, setModal] = useState<'add' | 'edit' | null>(null);
  const [form, setForm] = useState({ id: 0, customer_id: '', customer_name: '', customer_email: '', customer_phone: '', product_id: '', product_name: '', amount: '', status: 'pending', note: '' });
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    setLoading(true); setError(false);
    const [o, p, c] = await Promise.all([
      safeFetch('/api/orders'),
      safeFetch('/api/products'),
      safeFetch('/api/customers'),
    ]);
    if (Array.isArray(o)) { setOrders(o); setError(false); } else setError(true);
    if (Array.isArray(p)) setProducts(p);
    if (Array.isArray(c)) setCustomers(c);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => { setForm({ id: 0, customer_id: '', customer_name: '', customer_email: '', customer_phone: '', product_id: '', product_name: '', amount: '', status: 'pending', note: '' }); setModal('add'); };
  const openEdit = (o: Order) => { 
    // For editing, we don't necessarily show email/phone in the order edit unless they are stored in the order, 
    // but for now let's focus on adding new orders with customer info.
    setForm({ id: o.id, customer_id: String(o.customer_id || ''), customer_name: o.customer_name, customer_email: '', customer_phone: '', product_id: String(o.product_id || ''), product_name: o.product_name, amount: String(o.amount), status: o.status, note: o.note }); 
    setModal('edit'); 
  };

  const save = async () => {
    const selCustomer = customers.find(c => c.id === Number(form.customer_id));
    const selProduct = products.find(p => p.id === Number(form.product_id));
    const payload = {
      ...form,
      customer_id: Number(form.customer_id) || null,
      customer_name: selCustomer?.name || form.customer_name,
      customer_email: selCustomer?.email || form.customer_email,
      customer_phone: selCustomer?.phone || form.customer_phone,
      product_id: Number(form.product_id) || null,
      product_name: selProduct?.name || form.product_name,
      amount: Number(form.amount) || selProduct?.price || 0,
    };
    const data = await safeFetch('/api/orders', { method: modal === 'add' ? 'POST' : 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (data?.error) { alert('Lỗi: ' + data.error); return; }
    setModal(null); load();
  };

  const del = async (id: number) => {
    if (!confirm('Xóa đơn hàng này?')) return;
    await safeFetch('/api/orders', { method: 'DELETE', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id }) });
    load();
  };

  const quickStatus = async (id: number, status: string) => {
    const o = orders.find(x => x.id === id);
    if (!o) return;
    await safeFetch('/api/orders', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...o, status }) });
    load();
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);
  const revenue = orders.filter(o => o.status === 'paid').reduce((s, o) => s + o.amount, 0);

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        <StatCard label="Tổng đơn" value={orders.length} />
        <StatCard label="Doanh thu" value={fmtCurrency(revenue)} color="emerald" />
        <StatCard label="Chờ TT" value={orders.filter(o => o.status === 'pending').length} color="amber" />
        <StatCard label="Hủy" value={orders.filter(o => o.status === 'cancelled').length} color="red" />
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between mb-4">
        <div className="flex gap-1.5 flex-wrap">
          {['all', 'pending', 'paid', 'delivered', 'cancelled'].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${filter === s ? 'bg-emerald-500 text-black' : 'bg-white/[0.05] text-gray-400 hover:bg-white/[0.08]'}`}>
              {s === 'all' ? 'Tất cả' : STATUS_MAP[s]?.label || s}
            </button>
          ))}
        </div>
        <Btn variant="primary" onClick={openAdd}>+ Thêm đơn</Btn>
      </div>
      {loading ? <div className="text-center py-10 text-gray-600 animate-pulse">Đang tải...</div>
        : error ? <ErrBox msg="Không thể kết nối cơ sở dữ liệu" />
        : filtered.length === 0 ? <Empty icon="🛒" text="Không có đơn hàng nào" />
        : (
          <div className="space-y-2">
            {filtered.map(o => (
              <div key={o.id} className="bg-white/[0.03] border border-white/[0.07] rounded-2xl p-4 hover:border-white/[0.12] transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge status={o.status} />
                      <span className="text-gray-600 text-xs">#{o.id}</span>
                      <span className="text-gray-600 text-xs">{fmtDate(o.created_at)}</span>
                    </div>
                    <p className="text-white font-bold">{o.customer_name || '—'}</p>
                    <div className="flex items-center gap-3 mt-1 text-sm">
                      <span className="text-gray-400">{o.product_name || '—'}</span>
                      <span className="text-emerald-400 font-black">{fmtCurrency(o.amount)}</span>
                    </div>
                    {o.note && <p className="text-gray-600 text-xs mt-1 line-clamp-1">📝 {o.note}</p>}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {o.status === 'pending' && (
                      <Btn variant="primary" onClick={() => quickStatus(o.id, 'paid')}>✓ Xác nhận TT</Btn>
                    )}
                    <Btn onClick={() => openEdit(o)}>✏️</Btn>
                    <Btn variant="danger" onClick={() => del(o.id)}>🗑️</Btn>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      {modal && (
        <ModalWrap title={modal === 'add' ? 'Thêm đơn hàng' : 'Sửa đơn hàng'} onClose={() => setModal(null)}>
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-400 mb-1.5">Khách hàng</label>
            <select value={form.customer_id} onChange={e => setForm(f => ({ ...f, customer_id: e.target.value }))}
              className="w-full bg-[#181f2a] border border-white/[0.1] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition">
              <option value="">-- Chọn khách hàng --</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
            </select>
          </div>
          {!form.customer_id && (
            <>
              <Inp label="Tên khách hàng" value={form.customer_name} onChange={v => setForm(f => ({ ...f, customer_name: v }))} required />
              <div className="grid grid-cols-2 gap-3">
                <Inp label="Email" type="email" value={form.customer_email} onChange={v => setForm(f => ({ ...f, customer_email: v }))} />
                <Inp label="SĐT" type="tel" value={form.customer_phone} onChange={v => setForm(f => ({ ...f, customer_phone: v }))} />
              </div>
            </>
          )}
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-400 mb-1.5">Sản phẩm</label>
            <select value={form.product_id} onChange={e => {
              const pid = e.target.value;
              const prod = products.find(p => p.id === Number(pid));
              setForm(f => ({ ...f, product_id: pid, amount: prod ? String(prod.price) : f.amount }));
            }} className="w-full bg-[#181f2a] border border-white/[0.1] rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition">
              <option value="">-- Chọn sản phẩm --</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.name} — {fmtCurrency(p.price)}</option>)}
            </select>
          </div>
          <Inp label="Số tiền (VNĐ)" type="number" value={form.amount} onChange={v => setForm(f => ({ ...f, amount: v }))} required />
          <Sel label="Trạng thái" value={form.status} onChange={v => setForm(f => ({ ...f, status: v }))}
            options={[{ value: 'pending', label: 'Chờ thanh toán' }, { value: 'paid', label: 'Đã thanh toán' }, { value: 'delivered', label: 'Đã giao' }, { value: 'cancelled', label: 'Hủy' }]} />
          <Inp label="Ghi chú" value={form.note} onChange={v => setForm(f => ({ ...f, note: v }))} placeholder="Mã đơn, ghi chú..." />
          <div className="flex gap-2 pt-2">
            <Btn variant="ghost" onClick={() => setModal(null)}>Hủy</Btn>
            <Btn variant="primary" onClick={save} disabled={!form.amount}>💾 Lưu đơn</Btn>
          </div>
        </ModalWrap>
      )}
    </>
  );
}

/* ═══════════════════════════════════
   LOGIN SCREEN
   ═══════════════════════════════════ */
function LoginScreen({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(''); setLoading(true);
    const data = await safeFetch('/api/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass }),
    });
    setLoading(false);
    if (data?.success && data?.token) {
      localStorage.setItem('admin_token', data.token);
      localStorage.setItem('admin_token_ts', String(Date.now()));
      onLogin();
    } else {
      setError(data?.message || 'Email hoặc mật khẩu không đúng');
    }
  };

  return (
    <div className="min-h-screen bg-[#060609] flex items-center justify-center px-5" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[500px] rounded-full bg-emerald-500/[0.04] blur-[130px]" />
      </div>
      <div className="relative w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 mb-4 shadow-[0_0_24px_rgba(16,185,129,0.2)]">
            <span className="text-2xl">⚡</span>
          </div>
          <h1 className="text-white font-black text-2xl">Admin Panel</h1>
          <p className="text-gray-500 text-sm mt-1">Vibe Coding CRM</p>
        </div>

        <form onSubmit={submit} className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-7">
          <div className="mb-4">
            <label className="block text-sm font-semibold text-gray-400 mb-2">Email</label>
            <input
              type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="admin@email.com" autoComplete="email" required
              className="w-full bg-white/[0.04] border border-white/[0.1] rounded-xl px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition text-sm"
            />
          </div>
          <div className="mb-5">
            <label className="block text-sm font-semibold text-gray-400 mb-2">Mật khẩu</label>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'} value={pass} onChange={e => setPass(e.target.value)}
                placeholder="••••••••••" autoComplete="current-password" required
                className="w-full bg-white/[0.04] border border-white/[0.1] rounded-xl px-4 py-3 pr-12 text-white placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition text-sm"
              />
              <button type="button" onClick={() => setShowPass(!showPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 text-lg transition">
                {showPass ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-500/[0.08] border border-red-500/20 rounded-xl p-3 mb-4 text-center animate-in fade-in duration-200">
              <p className="text-red-400 text-sm font-semibold">❌ {error}</p>
            </div>
          )}

          <button type="submit" disabled={loading || !email || !pass}
            className="w-full py-3.5 rounded-full bg-emerald-500 hover:bg-emerald-400 text-black font-black text-base transition-all shadow-[0_0_30px_rgba(16,185,129,0.3)] hover:shadow-[0_0_50px_rgba(16,185,129,0.5)] disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5">
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-black/40 border-t-black rounded-full animate-spin" />
                Đang xác thực...
              </span>
            ) : 'Đăng nhập'}
          </button>
        </form>

        <p className="text-center text-gray-700 text-xs mt-4">Vibe Coding Admin · Powered by SePay</p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════
   MAIN ADMIN
   ═══════════════════════════════════ */
const TABS: { key: TabKey; label: string; icon: string }[] = [
  { key: 'orders',    label: 'Đơn hàng',   icon: '🛒' },
  { key: 'customers', label: 'Khách hàng', icon: '👥' },
  { key: 'products',  label: 'Sản phẩm',   icon: '📦' },
];

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [tab, setTab] = useState<TabKey>('orders');

  // Kiểm tra session khi load trang
  useEffect(() => {
    const token = localStorage.getItem('admin_token');
    const ts = parseInt(localStorage.getItem('admin_token_ts') || '0');
    const expired = Date.now() - ts > 24 * 60 * 60 * 1000; // 24h
    if (token && !expired) {
      setAuthed(true);
    }
    setChecking(false);
  }, []);

  const logout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_token_ts');
    setAuthed(false);
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-[#060609] flex items-center justify-center" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
        <div className="w-8 h-8 border-2 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
      </div>
    );
  }

  if (!authed) return <LoginScreen onLogin={() => setAuthed(true)} />;

  return (
    <div className="min-h-screen bg-[#060609] text-white" style={{ fontFamily: "'Inter', system-ui, sans-serif" }}>
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-emerald-500/[0.03] blur-[120px]" />
      </div>

      {/* Topbar */}
      <header className="relative sticky top-0 z-40 bg-[#060609]/95 backdrop-blur-xl border-b border-white/[0.07] px-5 py-3.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-black font-black text-sm shadow-[0_0_16px_rgba(16,185,129,0.4)]">⚡</div>
            <div>
              <h1 className="font-black text-white text-base leading-none">Admin Panel</h1>
              <p className="text-gray-600 text-xs mt-0.5">Vibe Coding CRM</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <a href="/khoa-hoc" target="_blank" className="text-xs text-gray-500 hover:text-emerald-400 transition hidden sm:flex items-center gap-1.5">
              🌐 Landing page
            </a>
            <button onClick={logout} className="text-xs px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-red-500/20 text-gray-400 hover:text-red-400 border border-white/[0.07] hover:border-red-500/20 transition">
              Đăng xuất
            </button>
          </div>
        </div>
      </header>

      <div className="relative max-w-5xl mx-auto px-4 sm:px-5 py-6">
        {/* Tabs */}
        <div className="flex gap-1 bg-white/[0.03] border border-white/[0.07] rounded-2xl p-1.5 mb-6">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${tab === t.key ? 'bg-emerald-500 text-black shadow-[0_0_16px_rgba(16,185,129,0.3)]' : 'text-gray-400 hover:text-white hover:bg-white/[0.04]'}`}>
              <span>{t.icon}</span>
              <span className="hidden sm:inline">{t.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div>
          {tab === 'orders'    && <OrdersTab />}
          {tab === 'customers' && <CustomersTab />}
          {tab === 'products'  && <ProductsTab />}
        </div>
      </div>
    </div>
  );
}
