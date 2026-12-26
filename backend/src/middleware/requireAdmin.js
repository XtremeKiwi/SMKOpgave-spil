const { pool } = require('../models/Database');
const requireAuth = require('./requireAuth');

async function verifyAdmin(req, res, next) {
    try {
        const [rows] = await pool.execute(
            'SELECT is_admin FROM users WHERE id = ?',
            [req.user.id]
        );
        if (!rows[0]) {
            return res.status(401).json({ error: 'Authentication required' });
        }
        if (!Number(rows[0].is_admin)) {
            return res.status(403).json({ error: 'Administrator access required' });
        }
        return next();
    } catch (error) {
        console.error('Failed to verify administrator access:', error);
        return res.status(500).json({ error: 'Failed to verify administrator access' });
    }
}

function requireAdmin(req, res, next) {
    return requireAuth(req, res, (error) => {
        if (error) {
            return next(error);
        }
        return verifyAdmin(req, res, next);
    });
}

module.exports = requireAdmin;
