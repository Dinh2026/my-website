import { NextRequest, NextResponse } from 'next/server';
import { IS_SUPABASE, getDb, IS_PROD } from '@/lib/db';
import { supabaseAdmin } from '@/lib/supabase';

/* ─── Unified helpers ─── */
async function dbAll(table: string) {
  if (IS_SUPABASE) {
    const { data, error } = await supabaseAdmin.from(table).select('*').order('created_at', { ascending: false });
    if (error) throw error;
    return data;
  }
  return getDb().prepare(`SELECT * FROM ${table} ORDER BY created_at DESC`).all();
}

async function dbGet(table: string, id: number) {
  if (IS_SUPABASE) {
    const { data, error } = await supabaseAdmin.from(table).select('*').eq('id', id).single();
    if (error) throw error;
    return data;
  }
  return getDb().prepare(`SELECT * FROM ${table} WHERE id = ?`).get(id);
}

export async function GET() {
  try {
    const products = await dbAll('products');
    return NextResponse.json(products);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const { name, description, price, quantity } = await request.json();
    if (!name) return NextResponse.json({ error: 'Tên sản phẩm không được trống' }, { status: 400 });

    if (IS_SUPABASE) {
      const { data, error } = await supabaseAdmin
        .from('products')
        .insert([{ name, description: description || '', price: Number(price) || 0, quantity: Number(quantity) || 0 }])
        .select()
        .single();
      if (error) throw error;
      return NextResponse.json(data, { status: 201 });
    } else {
      const db = getDb();
      const res = db.prepare(
        'INSERT INTO products (name, description, price, quantity) VALUES (?, ?, ?, ?)'
      ).run(name, description || '', Number(price) || 0, Number(quantity) || 0);
      const product = db.prepare('SELECT * FROM products WHERE id = ?').get(res.lastInsertRowid);
      return NextResponse.json(product, { status: 201 });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { id, name, description, price, quantity } = await request.json();
    if (IS_SUPABASE) {
      const { data, error } = await supabaseAdmin
        .from('products')
        .update({ name, description: description || '', price: Number(price) || 0, quantity: Number(quantity) || 0 })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return NextResponse.json(data);
    } else {
      const db = getDb();
      db.prepare(
        'UPDATE products SET name=?, description=?, price=?, quantity=? WHERE id=?'
      ).run(name, description || '', Number(price) || 0, Number(quantity) || 0, Number(id));
      const product = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
      return NextResponse.json(product);
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { id } = await request.json();
    if (IS_SUPABASE) {
      const { error } = await supabaseAdmin.from('products').delete().eq('id', id);
      if (error) throw error;
    } else {
      getDb().prepare('DELETE FROM products WHERE id = ?').run(Number(id));
    }
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
