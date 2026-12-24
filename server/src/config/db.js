const mysql = require('mysql2/promise');
const { db: cfg } = require('./env');

/**
 * MySQL connection pool for the GoDaddy Hosted Database.
 * Credentials come only from the DB_* environment variables and are never logged.
 */
let pool = null;
let ready = false;
/** True once CREATE TABLE IF NOT EXISTS has succeeded at least once in this process. */
let schemaReady = false;

/** Error codes meaning the database itself is unreachable (as opposed to a bad query). */
const CONNECTION_ERRORS = ['PROTOCOL_CONNECTION_LOST', 'ECONNREFUSED', 'ETIMEDOUT', 'ECONNRESET', 'ENOTFOUND', 'EAI_AGAIN', 'ER_ACCESS_DENIED_ERROR'];

/** Removes credentials from any text before it is logged. */
function redact(text) {
  let out = String(text ?? '');
  for (const secret of [cfg.password, cfg.user]) if (secret) out = out.split(secret).join('<redacted>');
  return out;
}

/** Safe, specific explanation of a connection failure (no secrets). */
function describeError(err) {
  const msg = `${err.code || err.name}: ${redact(err.message)}`;
  if (err.code === 'ER_ACCESS_DENIED_ERROR') return `${msg}\nHint: DB_USER / DB_PASSWORD rejected. Check the app's Secrets.`;
  if (err.code === 'ER_BAD_DB_ERROR') return `${msg}\nHint: DB_NAME does not exist on this server.`;
  if (['ENOTFOUND', 'EAI_AGAIN'].includes(err.code)) return `${msg}\nHint: DB_HOST could not be resolved.`;
  if (['ECONNREFUSED', 'ETIMEDOUT'].includes(err.code)) return `${msg}\nHint: the database is not reachable on DB_HOST:DB_PORT.`;
  return msg;
}

/** Table definitions. Created if missing; existing tables and rows are never dropped or altered. */
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS contacts (
    id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    first_name    VARCHAR(60)  NOT NULL,
    last_name     VARCHAR(60)  NOT NULL,
    location      VARCHAR(120) NOT NULL,
    email         VARCHAR(254) NOT NULL,
    phone         VARCHAR(25)  NOT NULL,
    services      JSON         NOT NULL,
    message       TEXT         NOT NULL,
    status        ENUM('New','Contacted','In Progress','Converted','Closed') NOT NULL DEFAULT 'New',
    assigned      VARCHAR(80)  NOT NULL DEFAULT 'Not Assigned',
    follow_up     ENUM('Pending','Scheduled','Done') NOT NULL DEFAULT 'Pending',
    email_sent    TINYINT(1)   NOT NULL DEFAULT 0,
    dedupe_hash   CHAR(64)     NOT NULL,
    created_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    updated_at    DATETIME(3)  NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),
    PRIMARY KEY (id),
    KEY idx_contacts_created_at (created_at),
    KEY idx_contacts_status (status),
    KEY idx_contacts_email (email),
    KEY idx_contacts_dedupe (dedupe_hash, created_at)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`,
];

function getPool() {
  if (!pool) {
    pool = mysql.createPool({
      host: cfg.host,
      port: cfg.port,
      database: cfg.name,
      user: cfg.user,
      password: cfg.password,
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      connectTimeout: 15000,
      enableKeepAlive: true,
      charset: 'utf8mb4',
      timezone: 'Z', // store and read DATETIME values as UTC
      dateStrings: false,
    });
    // Pool-level errors (e.g. a dropped idle connection) are logged safely; the pool reconnects on next use.
    pool.on('error', (err) => console.error('[db] pool error:', describeError(err)));
  }
  return pool;
}

/** Verifies the connection and makes sure the tables exist. Throws a redacted error on failure. */
async function connectDB() {
  if (!cfg.host || !cfg.name || !cfg.user) {
    throw new Error('Database is not configured (DB_HOST / DB_NAME / DB_USER missing).');
  }
  console.log(`[db] connecting to MySQL at ${cfg.host}:${cfg.port}/${cfg.name} ...`);
  try {
    const conn = await getPool().getConnection();
    try {
      await conn.ping();
      for (const sql of SCHEMA) await conn.query(sql);
    } finally {
      conn.release();
    }
  } catch (err) {
    ready = false;
    const wrapped = new Error(`MySQL connection failed. ${describeError(err)}`);
    wrapped.name = 'DatabaseConnectionError';
    throw wrapped;
  }
  schemaReady = true;
  ready = true;
  console.log(`[db] MySQL connected (${cfg.host}/${cfg.name}); tables ready`);
}

/** Runs a parameterized query. Marks the database unavailable on connection-level failures. */
async function query(sql, params = []) {
  try {
    const [rows] = await getPool().execute(sql, params);
    return rows;
  } catch (err) {
    if (CONNECTION_ERRORS.includes(err.code)) ready = false;
    err.message = redact(err.message);
    throw err;
  }
}

/** Runs `fn(conn)` inside a transaction; commits on success, rolls back on error. */
async function withTransaction(fn) {
  const conn = await getPool().getConnection();
  try {
    await conn.beginTransaction();
    const result = await fn(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn.rollback().catch(() => {});
    err.message = redact(err.message);
    throw err;
  } finally {
    conn.release();
  }
}

/**
 * Holds a MySQL named lock around a whole transaction: the lock is released only after COMMIT,
 * so a concurrent caller waiting on the same name always sees the committed rows.
 */
async function withLockedTransaction(lockName, fn, timeoutSec = 5) {
  const conn = await getPool().getConnection();
  let locked = false;
  try {
    const [[res]] = await conn.query('SELECT GET_LOCK(?, ?) AS ok', [lockName, timeoutSec]);
    if (res.ok !== 1) throw Object.assign(new Error('Could not obtain lock'), { code: 'ER_LOCK_WAIT_TIMEOUT' });
    locked = true;
    await conn.beginTransaction();
    try {
      const result = await fn(conn);
      await conn.commit();
      return result;
    } catch (err) {
      await conn.rollback().catch(() => {});
      throw err;
    }
  } catch (err) {
    if (CONNECTION_ERRORS.includes(err.code)) ready = false;
    err.message = redact(err.message);
    throw err;
  } finally {
    if (locked) await conn.query('SELECT RELEASE_LOCK(?)', [lockName]).catch(() => {});
    conn.release();
  }
}

const isReady = () => ready;

/** Live check used by /api/health: pings the database and updates the ready flag. */
async function ping() {
  // Until the tables have been created, a successful ping is not enough: run the full setup instead.
  if (!schemaReady) {
    await connectDB().catch(() => {});
    return ready;
  }
  try {
    await getPool().query('SELECT 1');
    ready = true;
  } catch {
    ready = false;
  }
  return ready;
}

async function disconnectDB() {
  if (pool) await pool.end().catch(() => {});
  pool = null;
  ready = false;
}

module.exports = { connectDB, disconnectDB, query, withTransaction, withLockedTransaction, isReady, ping, describeError };
