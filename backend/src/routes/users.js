const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const { getProfile, getProfileByUsername, updateProfile } = require('../models/Profiles');

const router = express.Router();

router.get('/me', requireAuth, async (req, res) => {
    try {
        const profile = await getProfile(req.user.id);
        if (!profile) {
            return res.status(404).json({ error: 'Profile not found' });
        }
        return res.json(profile);
    } catch (error) {
        return res.status(500).json({ error: 'Failed to fetch profile', message: error.message });
    }
});

router.put('/me', requireAuth, async (req, res) => {
    try {
        const profile = await updateProfile(req.user.id, req.body);
        if (!profile) {
            return res.status(404).json({ error: 'Profile not found' });
        }
        return res.json(profile);
    } catch (error) {
        return res.status(400).json({ error: 'Failed to update profile', message: error.message });
    }
});

router.get('/:username', requireAuth, async (req, res) => {
    try {
        const profile = await getProfileByUsername(req.params.username);
        if (!profile) {
            return res.status(404).json({ error: 'Profile not found' });
        }
        return res.json(profile);
    } catch (error) {
        return res.status(500).json({ error: 'Failed to fetch profile', message: error.message });
    }
});

module.exports = router;
