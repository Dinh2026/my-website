import { NextResponse } from 'next/server';
import { IS_SUPABASE, getDb } from '@/lib/db';
import { supabaseAdmin } from '@/lib/supabase';

// SQL schema as individual statements for Supabase RPC execution
const TABLE_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS products (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    price INTEGER NOT NULL DEFAULT 0,
    quantity INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS customers (
    id BIGSERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT DEFAULT '',
    zalo TEXT DEFAULT '',
    email TEXT DEFAULT '',
    registered_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id BIGSERIAL PRIMARY KEY,
    customer_id BIGINT,
    customer_name TEXT DEFAULT '',
    product_id BIGINT,
    product_name TEXT DEFAULT '',
    amount INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending',
    note TEXT DEFAULT '',
    sepay_id TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS sepay_transactions (
    id BIGSERIAL PRIMARY KEY,
    sepay_id BIGINT UNIQUE,
    gateway TEXT,
    transaction_date TEXT,
    account_number TEXT,
    content TEXT,
    transfer_type TEXT,
    transfer_amount INTEGER,
    reference_code TEXT,
    matched_order_id BIGINT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
  )`,
];

export async function GET() {
  try {
    if (IS_SUPABASE) {
      // Step 1: Try creating tables via Supabase's REST + pg_dump workaround
      // Supabase doesn't allow raw SQL via the JS client directly,
      // so we use the /rest/v1/rpc endpoint with a custom function if available,
      // OR we just upsert data and let Supabase tables exist (created via dashboard).
      
      // First try to see if tables exist by querying products
      const { error: checkError } = await supabaseAdmin
        .from('products')
        .select('id')
        .limit(1);

      // If table doesn't exist, try creating via Supabase Management API
      if (checkError && checkError.message.includes('relation') && checkError.message.includes('does not exist')) {
        // Try using postgres REST API directly through Supabase service key
        const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim();
        const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
        
        const results: string[] = [];
        
        for (const sql of TABLE_STATEMENTS) {
          try {
            // Use Supabase's pg REST endpoint
            const res = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'apikey': serviceKey,
                'Authorization': `Bearer ${serviceKey}`,
              },
              body: JSON.stringify({ query: sql }),
            });
            
            if (res.ok) {
              results.push(`✓ Created table`);
            } else {
              // Try alternative: use query parameter
              const res2 = await fetch(`${supabaseUrl}/rest/v1/`, {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'apikey': serviceKey,
                  'Authorization': `Bearer ${serviceKey}`,
                  'Prefer': 'return=minimal',
                },
              });
              results.push(`⚠ Table creation needs manual SQL - see instructions below`);
            }
          } catch {
            results.push(`✗ Error creating table`);
          }
        }

        return NextResponse.json({
          message: 'Tables need to be created manually in Supabase Dashboard',
          status: 'needs_schema',
          instructions: [
            '1. Go to https://supabase.com/dashboard/project/pwswjgpjluaklavditda/sql/new',
            '2. Copy and run the SQL below',
            '3. Then visit /api/seed again to seed data'
          ],
          sql: TABLE_STATEMENTS.map(s => s + ';').join('\n\n'),
          results,
        }, { status: 200 });
      }

      // Step 2: Seed default product if tables exist
      const { data: existing } = await supabaseAdmin
        .from('products')
        .select('id')
        .eq('price', 600000)
        .limit(1);

      if (!existing || existing.length === 0) {
        const { error: insertError } = await supabaseAdmin.from('products').insert([
          {
            name: 'Hệ Thống Kiếm Tiền 24/7 Với Vibe Coding',
            description: '6 Module · Xóa mù Vibe Coding · Chọn idea · Thiết kế sản phẩm · Build app bằng AI · Landing page · Marketing. Dành cho solopreneur.',
            price: 600000,
            quantity: 999,
          }
        ]);

        if (insertError) throw insertError;

        return NextResponse.json({
          success: true,
          message: '✅ Supabase seeded successfully! Default product created.',
          tables: 'exist',
        });
      }

      return NextResponse.json({
        success: true,
        message: '✅ Database OK — product already exists',
        tables: 'exist',
        count: existing.length,
      });

    } else {
      // Local SQLite mode
      const db = getDb();
      const existing = db.prepare('SELECT id FROM products WHERE price = 600000 LIMIT 1').get();
      if (!existing) {
        db.prepare('INSERT INTO products (name, description, price, quantity) VALUES (?, ?, ?, ?)').run(
          'Hệ Thống Kiếm Tiền 24/7 Với Vibe Coding',
          '6 Module · Xóa mù Vibe Coding · Chọn idea · Thiết kế sản phẩm · Build app bằng AI · Landing page · Marketing. Dành cho solopreneur.',
          600000,
          999
        );
        return NextResponse.json({ success: true, message: 'Local SQLite seeded successfully' });
      }
      return NextResponse.json({ success: true, message: 'Local product already exists' });
    }
  } catch (error: any) {
    console.error('[seed] Error:', error?.message);
    return NextResponse.json({
      error: error.message,
      hint: 'Tables may not exist in Supabase yet. Please create them using the SQL Editor.',
      sql_url: 'https://supabase.com/dashboard/project/pwswjgpjluaklavditda/sql/new',
      sql: TABLE_STATEMENTS.map(s => s + ';').join('\n\n'),
    }, { status: 500 });
  }
}
