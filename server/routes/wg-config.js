import express from 'express';
import { query } from '../db.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get WireGuard config for current user
router.get('/config', authenticate, async (req, res, next) => {
  try {
    const result = await query(
      `SELECT wg_public_key, wg_address FROM users WHERE id = $1`,
      [req.user.id]
    );

    if (result.rows.length === 0 || !result.rows[0].wg_public_key) {
      return res.status(404).json({ error: 'WireGuard config not found' });
    }

    const user = result.rows[0];

    // Generate WireGuard config INI format
    const config = `
[Interface]
PrivateKey = ${process.env.WG_PRIVATE_KEY}
Address = ${user.wg_address}/32
DNS = 1.1.1.1, 1.0.0.1

[Peer]
PublicKey = ${user.wg_public_key}
AllowedIPs = 0.0.0.0/0
Endpoint = ${process.env.WG_SERVER_ADDRESS}:${process.env.WG_SERVER_PORT}
PersistentKeepalive = 25
    `.trim();

    res.type('text/plain').send(config);
  } catch (error) {
    next(error);
  }
});

// Get WireGuard status
router.get('/status', authenticate, async (req, res, next) => {
  try {
    const result = await query(
      `SELECT 
        COUNT(*) as total_peers,
        SUM(CASE WHEN last_handshake > NOW() - INTERVAL '5 minutes' THEN 1 ELSE 0 END) as active_peers,
        SUM(data_sent) as total_sent,
        SUM(data_received) as total_received
       FROM wg_peers
       WHERE user_id = $1`,
      [req.user.id]
    );

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

export default router;
