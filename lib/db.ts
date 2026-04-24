const IS_TURSO = !!(process.env.TURSO_DATABASE_URL && process.env.TURSO_DATABASE_URL !== 'file:./brain.db');
const IS_SUPABASE = !!process.env.NEXT_PUBLIC_SUPABASE_URL;
const IS_PROD = IS_SUPABASE || IS_TURSO;

/* ─── SCHEMAS ─── */
const PG_SCHEMA = `
  CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    price INTEGER NOT NULL DEFAULT 0,
    quantity INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS customers (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT DEFAULT '',
    zalo TEXT DEFAULT '',
    email TEXT DEFAULT '',
    registered_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS orders (
    id SERIAL PRIMARY KEY,
    customer_id INTEGER REFERENCES customers(id),
    customer_name TEXT DEFAULT '',
    product_id INTEGER REFERENCES products(id),
    product_name TEXT DEFAULT '',
    amount INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending',
    note TEXT DEFAULT '',
    sepay_id TEXT,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sepay_transactions (
    id SERIAL PRIMARY KEY,
    sepay_id BIGINT UNIQUE,
    gateway TEXT,
    transaction_date TEXT,
    account_number TEXT,
    content TEXT,
    transfer_type TEXT,
    transfer_amount INTEGER,
    reference_code TEXT,
    matched_order_id INTEGER REFERENCES orders(id),
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS scheduled_emails (
    id SERIAL PRIMARY KEY,
    customer_email TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    email_type TEXT NOT NULL,
    send_at TIMESTAMPTZ NOT NULL,
    sent INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
  );
`;

const SQLITE_SCHEMA = `
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT DEFAULT '',
    price INTEGER NOT NULL DEFAULT 0,
    quantity INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT DEFAULT '',
    zalo TEXT DEFAULT '',
    email TEXT DEFAULT '',
    registered_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER,
    customer_name TEXT DEFAULT '',
    product_id INTEGER,
    product_name TEXT DEFAULT '',
    amount INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'pending',
    note TEXT DEFAULT '',
    sepay_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS sepay_transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sepay_id INTEGER UNIQUE,
    gateway TEXT,
    transaction_date TEXT,
    account_number TEXT,
    content TEXT,
    transfer_type TEXT,
    transfer_amount INTEGER,
    reference_code TEXT,
    matched_order_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS scheduled_emails (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_email TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    email_type TEXT NOT NULL,
    send_at DATETIME NOT NULL,
    sent INTEGER NOT NULL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`;

const SCHEMA = PG_SCHEMA;


/* ═══════════════════════════════════
   LOCAL MODE: better-sqlite3
   ═══════════════════════════════════ */
function getLocalDb() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const Database = require('better-sqlite3');
  const path = require('path');
  // Vercel production: dùng /tmp (writable). Local dev: project root.
  const isVercel = process.env.VERCEL === '1' || process.env.VERCEL_ENV !== undefined;
  const dbPath = isVercel ? '/tmp/brain.db' : path.join(process.cwd(), 'brain.db');
  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.exec(SQLITE_SCHEMA);
  return db;
}

let _localDb: ReturnType<typeof getLocalDb> | null = null;
export function getDb() {
  if (!_localDb) _localDb = getLocalDb();
  return _localDb;
}

/* ═══════════════════════════════════
   TURSO MODE: libSQL async client
   ═══════════════════════════════════ */
import type { Client as LibSQLClient, ResultSet } from '@libsql/client';

let _tursoClient: LibSQLClient | null = null;

function getTursoClient(): LibSQLClient {
  if (!_tursoClient) {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { createClient } = require('@libsql/client');
    _tursoClient = createClient({
      url: process.env.TURSO_DATABASE_URL!,
      authToken: process.env.TURSO_AUTH_TOKEN,
    });
  }
  return _tursoClient!;
}

/** Run multiple SQL statements for schema init */
export async function initTurso() {
  const client = getTursoClient();
  // Split schema by semicolons for individual execution
  const statements = SCHEMA.split(';').map(s => s.trim()).filter(Boolean);
  for (const sql of statements) {
    await client.execute(sql);
  }
}

/** Unified high-level access for all routes */
import { supabaseAdmin } from './supabase';

export async function dbQuery(sql: string, params: any[] = []) {
  if (IS_SUPABASE) {
    // Supabase doesn't support raw SQL strings easily via its JS client without RPC.
    // However, for this project, we'll use supabaseAdmin for specific table operations or rpc if needed.
    // BUT since we want to keep the "SQL style" for now, we'll try to use the standard client for CRUD.
    // For simplicity, we'll refactor the callers to use the supabase client directly for now,
    // OR we can use the 'postgres' package if the user allows.
    // GIVEN the user's constraints, we'll use the Supabase Client API in the routes.
    return null;
  }
  if (IS_TURSO) {
    const { createClient } = require('@libsql/client');
    const client = createClient({ url: process.env.TURSO_DATABASE_URL!, authToken: process.env.TURSO_AUTH_TOKEN });
    return await client.execute({ sql, args: params });
  }
  return getDb().prepare(sql).all(...params);
}

export { IS_TURSO, IS_SUPABASE, IS_PROD, SCHEMA };
export default getDb;
