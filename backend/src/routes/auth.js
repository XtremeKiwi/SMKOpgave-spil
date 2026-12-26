const express = require('express');
const { register, login, verifyToken } = require('../models/Auth');
const { getUserById } = require('../models/User');
require('dotenv').config();

const router = express.Router();

// POST /api/auth/register - Register new user
router.post('/register', async (req, res) => {
    try {
        const result = await register(req.body);
        res.json(result);
    } catch (error) {
        res.status(400).json({ error: 'Registration failed', message: error.message });
    }
});

// POST /api/auth/login - Login user
router.post('/login', async (req, res) => {
    try {
        const result = await login(req.body);
        res.json(result);
    } catch (error) {
        res.status(401).json({ error: 'Login failed', message: error.message });
    }
});

// GET /api/auth/me - Get current user (protected route)
router.get('/me', async (req, res) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
        return res.status(401).json({ error: 'No token provided' });
    }

    let identity;
    try {
        identity = verifyToken(token);
    } catch {
        return res.status(401).json({ error: 'Invalid or expired token' });
    }

    try {
        const user = await getUserById(identity.id);
        if (!user) {
            return res.status(401).json({ error: 'Invalid or expired token' });
        }
        return res.json({
            user: {
                id: user.id,
                email: user.email,
                username: user.username,
                school: user.school,
                isAdmin: Number(user.is_admin) === 1
            }
        });
    } catch (error) {
        return res.status(500).json({ error: 'Failed to fetch current user', message: error.message });
    }
});

module.exports = router;
