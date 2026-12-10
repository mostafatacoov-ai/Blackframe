import 'server-only';
import mysql, { type Pool, type PoolConnection, type ResultSetHeader, type RowDataPacket } from 'mysql2/promise';
import { dbConfig } from './env';
import { migrate } from './migrations';

/** Values that may be bound to a `?`. Objects are refused so they can't change the shape of a query. */
export type SqlValue = string | number | boolean | Date | null;
export type SqlParam = SqlValue | readonly (string | number)[];

export class DatabaseUnavailableError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'DatabaseUnavailableError';
  }
}

interface DbState {
  pool: Pool;
  ready: Promise<void> | null;
}

// Survives hot reloads in development, where modules are re-evaluated.
const globalForDb = globalThis as unknown as { __bfDb?: DbState };

function state(): DbState {
  if (globalForDb.__bfDb) return globalForDb.__bfDb;

  const config = dbConfig();
  if (!config) throw new DatabaseUnavailableError('The database is not configured (DB_NAME and DB_USER are missing).');

  const pool = mysql.createPool({
    ...config,
    charset: 'utf8mb4',
    timezone: 'Z',
    // DATE columns stay 'YYYY-MM-DD' strings; DATETIME columns become Date objects in UTC.
    dateStrings: ['DATE'],
    decimalNumbers: false,
    multipleStatements: false,
    connectionLimit: 6,
    maxIdle: 2,
    idleTimeout: 60_000,
    queueLimit: 200,
    connectTimeout: 8_000,
    enableKeepAlive: true,
  });

  // Queued ahead of the first query on every new connection. ONLY_FULL_GROUP_BY is left out on
  // purpose: MariaDB then refuses "GROUP BY c.id" queries that also select c.name.
  pool.pool.on('connection', (connection) => {
    connection.query(
      "SET time_zone = '+00:00', sql_mode = 'STRICT_TRANS_TABLES,NO_ZERO_DATE,NO_ZERO_IN_DATE,ERROR_FOR_DIVISION_BY_ZERO'"
    );
  });

  globalForDb.__bfDb = { pool, ready: null };
  return globalForDb.__bfDb;
}

export const isDatabaseConfigured = () => dbConfig() !== null;

/** Returns the pool once the tables exist. The check runs once per process. */
async function readyPool(): Promise<Pool> {
  const s = state();
  if (!s.ready) {
    s.ready = migrate(s.pool).catch((error) => {
      s.ready = null; // Try again on the next request.
      throw new DatabaseUnavailableError('The database could not be reached or prepared.', { cause: error });
    });
  }
  await s.ready;
  return s.pool;
}

/**
 * Dates lose their milliseconds. DATETIME columns have none, and MySQL rounds where MariaDB cuts:
 * rounding up would put something stored as "now" into the future.
 */
const wholeSeconds = (p: SqlParam) => (p instanceof Date ? new Date(Math.floor(p.getTime() / 1000) * 1000) : p);

function prepareParams(params: readonly SqlParam[]): unknown[] {
  for (const p of params) {
    const list = Array.isArray(p) ? p : [p];
    if (Array.isArray(p) && p.length === 0) throw new Error('Empty list bound to a query. Handle the empty case first.');
    for (const v of list) {
      const ok = v === null || v instanceof Date || ['string', 'number', 'boolean'].includes(typeof v);
      if (!ok || (typeof v === 'number' && !Number.isFinite(v))) {
        throw new Error(`Unsupported value bound to a query: ${typeof v}`);
      }
      if (v instanceof Date && Number.isNaN(v.getTime())) throw new Error('Invalid date bound to a query.');
    }
  }
  return params.map(wholeSeconds);
}

/** Runs queries either on the pool or inside a transaction. Repository functions accept one of these. */
export interface Db {
  /** SELECT returning rows. Use `IN (?)` with an array for lists. */
  rows<T>(sql: string, params?: readonly SqlParam[]): Promise<T[]>;
  /** SELECT returning the first row, or null. */
  row<T>(sql: string, params?: readonly SqlParam[]): Promise<T | null>;
  /** INSERT / UPDATE / DELETE. */
  run(sql: string, params?: readonly SqlParam[]): Promise<{ insertId: number; affectedRows: number }>;
}

/** The driver adds the whole query with its values to its errors, and errors end up in the log. */
const withoutValues = (error: unknown): never => {
  if (error && typeof error === 'object' && 'sql' in error) delete error.sql;
  throw error;
};

function wrap(get: () => Promise<Pool | PoolConnection>): Db {
  const rows = async <T>(sql: string, params: readonly SqlParam[] = []) => {
    const [result] = await (await get()).query<RowDataPacket[]>(sql, prepareParams(params)).catch(withoutValues);
    return result as unknown as T[];
  };
  return {
    rows,
    row: async <T>(sql: string, params: readonly SqlParam[] = []) => (await rows<T>(sql, params))[0] ?? null,
    run: async (sql, params = []) => {
      const [result] = await (await get()).query<ResultSetHeader>(sql, prepareParams(params)).catch(withoutValues);
      return { insertId: result.insertId, affectedRows: result.affectedRows };
    },
  };
}

export const db: Db = wrap(readyPool);

/** Runs `work` in a transaction. Everything inside must use the `tx` it is given. */
export async function transaction<T>(work: (tx: Db) => Promise<T>): Promise<T> {
  const connection = await (await readyPool()).getConnection();
  let broken = false;
  try {
    await connection.beginTransaction();
    const result = await work(wrap(async () => connection));
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback().catch(() => {
      broken = true;
    });
    throw error;
  } finally {
    if (broken) connection.destroy();
    else connection.release();
  }
}

/** Escapes % and _ so that typed text is matched literally: `LIKE ?` with `like(term)`. */
export const like = (term: string) => `%${term.replace(/[\\%_]/g, (c) => `\\${c}`)}%`;

export const isDuplicateKey = (error: unknown) => (error as { code?: string } | null)?.code === 'ER_DUP_ENTRY';
