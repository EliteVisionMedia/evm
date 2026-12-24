# EVM API (server)

Express + MySQL backend for the Elite Vision Media website (GoDaddy Hosted Database in production).

## Setup

```bash
cd server
npm install
cp .env.example .env   # then set DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD
npm run dev            # nodemon, http://localhost:5000
# or: npm start
```

The frontend dev server (Vite, port 5173) proxies `/api` to `http://localhost:5000`.

## Endpoints

| Method | Path           | Description                     |
| ------ | -------------- | ------------------------------- |
| GET    | `/api/health`  | Server + database status        |
| POST   | `/api/contact` | Submit a Contact Us enquiry     |

### POST /api/contact

```json
{
  "firstName": "Vinoth",
  "lastName": "Kumar",
  "location": "Coimbatore, Tamil Nadu",
  "email": "example@gmail.com",
  "phone": "+919876543210",
  "services": ["Digital Marketing", "Video Production"],
  "message": "Optional"
}
```

- `201` `{ "success": true, "message": "...", "data": { "id": "..." } }`
- `422` `{ "success": false, "message": "...", "errors": { "field": "message" } }`
- `503` database unavailable
- An identical submission within 10 minutes returns `201` with the original `id` and sends no second email.

## Database

The `contacts` table is created automatically on first start (`CREATE TABLE IF NOT EXISTS`; existing data is never dropped).
Columns: `id`, `first_name`, `last_name`, `location`, `email`, `phone`, `services` (JSON array), `message`,
`status` (New), `assigned` (Not Assigned), `follow_up` (Pending), `email_sent`, `dedupe_hash`, `created_at`, `updated_at`.

## Environment variables

| Name | Purpose |
| ---- | ------- |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` | MySQL connection (injected by GoDaddy Hosted Database) |
| `CLIENT_URL` | Allowed website origins, comma-separated |
| `NODE_ENV` | `production` on the server |
| `RESEND_API_KEY`, `EMAIL_FROM`, `RECEIVER_EMAIL` | Enquiry notification email |
| `PORT` | Set by the host |

`.env` holds real credentials and is git-ignored. Never commit it.
