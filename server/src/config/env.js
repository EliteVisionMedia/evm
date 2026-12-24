// GoDaddy Hosted Database injects these automatically. Missing values only disable the contact API
// (it answers 503); the server itself still starts so the website keeps working.
const required = ['DB_HOST', 'DB_NAME', 'DB_USER'];
for (const key of required) {
  if (!process.env[key]) console.error(`[config] Missing environment variable ${key}. Set it in the app's Secrets (or server/.env locally).`);
}

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT) || 5000,
  /** MySQL (GoDaddy Hosted Database). */
  db: {
    host: process.env.DB_HOST || '',
    port: Number(process.env.DB_PORT) || 3306,
    name: process.env.DB_NAME || '',
    user: process.env.DB_USER || '',
    password: process.env.DB_PASSWORD || '',
  },
  /** Comma-separated list allowed, e.g. "http://localhost:5173,https://elitevisionmedia.in". */
  clientUrls: (process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((s) => s.trim()).filter(Boolean),
  /** Resend email notifications for contact enquiries. Optional: leads are saved even if unset. */
  email: {
    apiKey: process.env.RESEND_API_KEY || '',
    from: process.env.EMAIL_FROM || '',
    to: (process.env.RECEIVER_EMAIL || '').split(',').map((s) => s.trim()).filter(Boolean),
  },
};
