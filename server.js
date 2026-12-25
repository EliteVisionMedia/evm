// Serves the built React site (frontend/dist, built by `npm install` via postinstall) and sends every unknown route to index.html,
// so links like /about or /services/digital-marketing work on refresh.
const path = require('path');
const express = require('express');

const app = express();
const dist = path.join(__dirname, 'frontend', 'dist');

// The contact API is hosted separately. Until it is connected, answer clearly instead of with the HTML page.
app.all(/^\/api(\/|$)/, (_req, res) => res.status(503).json({ success: false, message: 'Online enquiries are temporarily unavailable.' }));

app.use(express.static(dist, { maxAge: '7d', index: false, setHeaders: (res, file) => file.endsWith('.html') && res.setHeader('Cache-Control', 'no-cache') }));
app.get(/.*/, (_req, res) => res.sendFile(path.join(dist, 'index.html')));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`EVM website running on port ${port}`));
