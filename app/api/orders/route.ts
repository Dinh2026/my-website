import { NextRequest, NextResponse } from 'next/server';
import { IS_SUPABASE, getDb } from '@/lib/db';
import { supabaseAdmin } from '@/lib/supabase';
import { sendOrderConfirmEmail, sendInstructionEmail, sendWelcomeEmail } from '@/lib/email';

/* ─── Extract order code from note field ─── */
function extractOrderCode(note: string): string {
  const match = note?.match(/Mã đơn:\s*([A-Z0-9]+)/);
  return match ? match[1] : `DH${Date.now().toString().slice(-6)}`;
}

/* ─── Lookup customer email from customer_id or fallback ─── */
async function findCustomerEmail(customerId: number | null, fallbackName: string, fallbackEmail?: string): Promise<{ email: string; name: string } | null> {
  if (fallbackEmail) return { email: fallbackEmail, name: fallbackName };
  if (!customerId) return null;
  try {
    if (IS_SUPABASE) {
      const { data } = await supabaseAdmin.from('customers').select('email, name').eq('id', customerId).single();
      return data && data.email ? { email: data.email, name: data.name } : null;
    } else {
      const cust = getDb().prepare('SELECT email, name FROM customers WHERE id = ?').get(Number(customerId)) as any;
      return cust && cust.email ? { email: cust.email, name: cust.name } : null;
    }
  } catch { return null; }
}

async function dbAll(table: string) {
  if (IS_SUPABASE) {
    const { data, error } = await supabaseAdmin.from(table).select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }
  return getDb().prepare(`SELECT * FROM ${table} ORDER BY created_at DESC`).all();
}

export async function GET() {
  try {
    const orders = await dbAll('orders');
    return NextResponse.json(orders);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { customer_id, customer_name, customer_email, customer_phone, product_id, product_name, amount, status, note } = await request.json();

    let finalCustomerId = customer_id ? Number(customer_id) : null;
    let finalCustomerName = customer_name || '';

    // Nếu không có customer_id, thử tạo khách hàng mới
    if (!finalCustomerId && (customer_email || customer_phone)) {
      if (IS_SUPABASE) {
        const { data: newCust, error: cError } = await supabaseAdmin
          .from('customers')
          .insert([{ name: customer_name || 'Khách lẻ', email: customer_email || '', phone: customer_phone || '', zalo: customer_phone || '' }])
          .select()
          .single();
        if (!cError && newCust) {
          finalCustomerId = newCust.id;
          finalCustomerName = newCust.name;
          // Gửi Email 1: Chào mừng (vì đây là khách mới tinh)
          if (customer_email) sendWelcomeEmail(customer_email, finalCustomerName).catch(console.error);
        }
      } else {
        const db = getDb();
        const res = db.prepare('INSERT INTO customers (name, email, phone, zalo) VALUES (?, ?, ?, ?)').run(customer_name || 'Khách lẻ', customer_email || '', customer_phone || '', customer_phone || '');
        finalCustomerId = Number(res.lastInsertRowid);
        finalCustomerName = customer_name || 'Khách lẻ';
        // Gửi Email 1: Chào mừng (vì đây là khách mới tinh)
        if (customer_email) sendWelcomeEmail(customer_email, finalCustomerName).catch(console.error);
      }
    }

    if (IS_SUPABASE) {
      // 1. Kiểm tra tồn kho
      if (product_id) {
        const { data: product, error: pError } = await supabaseAdmin
          .from('products')
          .select('quantity')
          .eq('id', product_id)
          .single();
        if (pError) throw pError;
        if (product && product.quantity <= 0) {
          return NextResponse.json({ error: 'Sản phẩm đã hết hàng' }, { status: 400 });
        }

        // 2. Trừ tồn kho
        const { error: updError } = await supabaseAdmin
          .from('products')
          .update({ quantity: product.quantity - 1 })
          .eq('id', product_id)
          .gt('quantity', 0);
        if (updError) throw updError;
      }

      // 3. Tạo đơn hàng
      const { data: order, error: oError } = await supabaseAdmin
        .from('orders')
        .insert([{
          customer_id: finalCustomerId,
          customer_name: finalCustomerName,
          product_id: product_id ? Number(product_id) : null,
          product_name: product_name || '',
          amount: Number(amount) || 0,
          status: status || 'pending',
          note: note || '',
        }])
        .select()
        .single();
      if (oError) throw oError;
      
      // Xử lý gửi 3 email nếu đơn hàng được tạo với trạng thái 'paid'
      const custInfo = await findCustomerEmail(finalCustomerId, finalCustomerName, customer_email);
      if (custInfo?.email) {
        const oCode = extractOrderCode(note || '');
        if (status === 'paid') {
          // Gửi cả 3 mail cùng lúc: Chào mừng (đã gửi ở trên), Hướng dẫn, và Xác nhận
          sendInstructionEmail(custInfo.email, custInfo.name, product_name || 'Khóa học', Number(amount) || 0, oCode).catch(console.error);
          sendOrderConfirmEmail(custInfo.email, custInfo.name, product_name || 'Khóa học', Number(amount) || 0, oCode).catch(console.error);
        } else {
          // Gửi Email 2: Hướng dẫn thanh toán (đơn pending)
          sendInstructionEmail(custInfo.email, custInfo.name, product_name || 'Khóa học', Number(amount) || 0, oCode).catch(console.error);
        }
      }

      return NextResponse.json(order, { status: 201 });
    } else {
      const db = getDb();
      if (product_id) {
        const product = db.prepare('SELECT quantity FROM products WHERE id = ?').get(Number(product_id)) as any;
        if (product && product.quantity <= 0) return NextResponse.json({ error: 'Sản phẩm đã hết hàng' }, { status: 400 });
        db.prepare('UPDATE products SET quantity = quantity - 1 WHERE id = ? AND quantity > 0').run(Number(product_id));
      }
      const res = db.prepare(`
        INSERT INTO orders (customer_id, customer_name, product_id, product_name, amount, status, note)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `).run(
        finalCustomerId,
        finalCustomerName,
        product_id ? Number(product_id) : null,
        product_name || '',
        Number(amount) || 0,
        status || 'pending',
        note || ''
      );
      const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(res.lastInsertRowid) as any;
      
      // Xử lý gửi 3 email nếu đơn hàng được tạo với trạng thái 'paid'
      const custInfo = await findCustomerEmail(finalCustomerId, finalCustomerName, customer_email);
      if (custInfo?.email) {
        const oCode = extractOrderCode(note || '');
        if (status === 'paid') {
          // Gửi cả 3 mail cùng lúc
          sendInstructionEmail(custInfo.email, custInfo.name, product_name || 'Khóa học', Number(amount) || 0, oCode).catch(console.error);
          sendOrderConfirmEmail(custInfo.email, custInfo.name, product_name || 'Khóa học', Number(amount) || 0, oCode).catch(console.error);
        } else {
          // Gửi Email 2: Hướng dẫn thanh toán
          sendInstructionEmail(custInfo.email, custInfo.name, product_name || 'Khóa học', Number(amount) || 0, oCode).catch(console.error);
        }
      }

      return NextResponse.json(order, { status: 201 });
    }
  } catch (error: any) {
    console.error('Order Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, customer_name, product_name, amount, status, note, customer_id, product_id } = await request.json();
    if (IS_SUPABASE) {
      // Lấy status cũ để biết có vừa chuyển sang paid không
      const { data: oldOrder } = await supabaseAdmin.from('orders').select('status, customer_id, amount, note').eq('id', id).single();
      const { data, error } = await supabaseAdmin
        .from('orders')
        .update({
          customer_name: customer_name || '',
          product_name: product_name || '',
          amount: Number(amount) || 0,
          status: status || 'pending',
          note: note || '',
          customer_id: customer_id ? Number(customer_id) : null,
          product_id: product_id ? Number(product_id) : null,
        })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      // Gửi email xác nhận CHỈ khi vừa chuyển sang paid
      if (status === 'paid' && oldOrder?.status !== 'paid') {
        const custInfo = await findCustomerEmail(customer_id ? Number(customer_id) : null, customer_name || '');
        if (custInfo?.email) {
          const orderCode = extractOrderCode(note || '');
          sendOrderConfirmEmail(custInfo.email, custInfo.name, product_name || 'Sản phẩm', Number(amount) || 0, orderCode).catch(console.error);
        }
      }
      return NextResponse.json(data);
    } else {
      const db = getDb();
      // Lấy status cũ
      const oldOrder = db.prepare('SELECT status FROM orders WHERE id = ?').get(Number(id)) as any;
      db.prepare(
        'UPDATE orders SET customer_name=?, product_name=?, amount=?, status=?, note=?, customer_id=?, product_id=? WHERE id=?'
      ).run(customer_name || '', product_name || '', Number(amount) || 0, status || 'pending', note || '', customer_id ? Number(customer_id) : null, product_id ? Number(product_id) : null, Number(id));
      const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(id) as any;
      // Gửi email xác nhận CHỈ khi vừa chuyển sang paid
      if (status === 'paid' && oldOrder?.status !== 'paid') {
        const custInfo = await findCustomerEmail(customer_id ? Number(customer_id) : null, customer_name || '');
        if (custInfo?.email) {
          const orderCode = extractOrderCode(note || order?.note || '');
          sendOrderConfirmEmail(custInfo.email, custInfo.name, product_name || 'Sản phẩm', Number(amount) || 0, orderCode).catch(console.error);
        }
      }
      return NextResponse.json(order);
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    if (IS_SUPABASE) {
      const { error } = await supabaseAdmin.from('orders').delete().eq('id', id);
      if (error) throw error;
    } else {
      getDb().prepare('DELETE FROM orders WHERE id = ?').run(Number(id));
    }
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
