const { ping } = require('../config/db');

/** Reports live database reachability (pings MySQL on every call). */
exports.health = async (req, res) => {
  const db = (await ping()) ? 'connected' : 'disconnected';
  res.status(db === 'connected' ? 200 : 503).json({
    success: db === 'connected',
    status: db === 'connected' ? 'ok' : 'degraded',
    database: db,
    uptime: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
};
