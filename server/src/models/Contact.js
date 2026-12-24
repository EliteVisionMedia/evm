const crypto = require('crypto');
const { query, withLockedTransaction } = require('../config/db');

/** Identical submissions inside this window are treated as duplicates (double clicks, retries). */
const DUPLICATE_WINDOW_MS = 10 * 60 * 1000;

/** Fingerprint of an enquiry's content, used to detect repeated submissions. */
function fingerprint({ firstName, lastName, location, email, phone, services, message }) {
  const norm = (v) => String(v ?? '').trim().toLowerCase().replace(/\s+/g, ' ');
  const parts = [firstName, lastName, location, email, phone.replace(/\D/g, ''), [...services].map(norm).sort().join('|'), message].map(norm);
  return crypto.createHash('sha256').update(parts.join('\u0001')).digest('hex');
}

/** Maps a database row to the API/service shape. */
const toLead = (r) => ({
  id: String(r.id),
  firstName: r.first_name,
  lastName: r.last_name,
  location: r.location,
  email: r.email,
  phone: r.phone,
  services: typeof r.services === 'string' ? JSON.parse(r.services) : r.services,
  message: r.message,
  status: r.status,
  assigned: r.assigned,
  followUp: r.follow_up,
  emailSent: !!r.email_sent,
  createdAt: r.created_at,
});

/**
 * Inserts a validated enquiry unless an identical one arrived within the duplicate window.
 * A named lock serialises concurrent identical submissions so only one row is ever written.
 * Returns { lead, duplicate }.
 */
async function createContact(data) {
  const hash = fingerprint(data);
  // The lock is held until after COMMIT, so a concurrent identical request always sees this row.
  return withLockedTransaction(`evm_contact_${hash.slice(0, 40)}`, async (conn) => {
    const since = new Date(Date.now() - DUPLICATE_WINDOW_MS);
    const [existing] = await conn.execute(
      'SELECT * FROM contacts WHERE dedupe_hash = ? AND created_at >= ? ORDER BY id DESC LIMIT 1',
      [hash, since],
    );
    if (existing.length) return { lead: toLead(existing[0]), duplicate: true };

    const now = new Date();
    const [result] = await conn.execute(
      `INSERT INTO contacts
        (first_name, last_name, location, email, phone, services, message, dedupe_hash, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [data.firstName, data.lastName, data.location, data.email, data.phone, JSON.stringify(data.services), data.message || '', hash, now, now],
    );
    const [rows] = await conn.execute('SELECT * FROM contacts WHERE id = ?', [result.insertId]);
    return { lead: toLead(rows[0]), duplicate: false };
  });
}

/** Records that the notification email was delivered to Resend. */
const markEmailSent = (id) => query('UPDATE contacts SET email_sent = 1, updated_at = ? WHERE id = ?', [new Date(), id]);

module.exports = { createContact, markEmailSent, fingerprint, DUPLICATE_WINDOW_MS };
