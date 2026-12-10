import 'server-only';

// Every environment variable the server reads, in one place. See .env.example.

const read = (name: string) => {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
};

export interface DbConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}

export function dbConfig(): DbConfig | null {
  const database = read('DB_NAME');
  const user = read('DB_USER');
  if (database && user) {
    return {
      // On Hostinger 'localhost' can resolve to IPv6, which the database user may not be allowed to use.
      host: (read('DB_HOST') ?? '127.0.0.1').replace(/^localhost$/i, '127.0.0.1'),
      port: Number(read('DB_PORT') ?? 3306),
      user,
      password: process.env.DB_PASSWORD ?? '',
      database,
    };
  }

  const url = read('DATABASE_URL');
  if (!url) return null;
  try {
    const u = new URL(url);
    return {
      host: u.hostname.replace(/^localhost$/i, '127.0.0.1'),
      port: Number(u.port || 3306),
      user: decodeURIComponent(u.username),
      password: decodeURIComponent(u.password),
      database: decodeURIComponent(u.pathname.replace(/^\//, '')),
    };
  } catch {
    console.error('[crm] DATABASE_URL is not a valid URL');
    return null;
  }
}

/** One-time key that must be entered to create the first owner account. */
export const setupKey = () => read('CRM_SETUP_KEY');

/** Shared secret for the scheduled job that retries WhatsApp alerts. */
export const cronSecret = () => read('CRON_SECRET');

/** Optional. Used to encrypt stored credentials; falls back to a key derived from the database password. */
export const appSecret = () => read('APP_SECRET');

/** Only for automated tests, which point it at a local stand-in. */
export const whatsappApiBase = () => read('WHATSAPP_API_BASE');
