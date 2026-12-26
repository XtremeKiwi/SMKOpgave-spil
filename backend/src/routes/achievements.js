const express = require('express');
const {
    getAllAchievements,
    getAchievementById,
    createAchievement,
    updateAchievement,
    deleteAchievement,
    getUserAchievements
} = require('../models/Achievements');
const requireAuth = require('../middleware/requireAuth');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();

// GET /api/achievements - Get all achievements
router.get('/', async (req, res) => {
    try {
        const achievements = await getAllAchievements();
        res.json(achievements);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch achievements', message: error.message });
    }
});

router.get('/me', requireAuth, async (req, res) => {
    try {
        res.json(await getUserAchievements(req.user.id));
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch user achievements', message: error.message });
    }
});

// GET /api/achievements/:id - Get achievement by ID
router.get('/:id', async (req, res) => {
    try {
        const achievement = await getAchievementById(req.params.id);
        if (!achievement) {
            return res.status(404).json({ error: 'Achievement not found' });
        }
        res.json(achievement);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch achievement', message: error.message });
    }
});

// POST /api/achievements - Create new achievement
router.post('/', requireAdmin, async (req, res) => {
    try {
        const achievement = await createAchievement(req.body);
        res.status(201).json(achievement);
    } catch (error) {
        res.status(400).json({ error: 'Failed to create achievement', message: error.message });
    }
});

// PUT /api/achievements/:id - Update achievement
router.put('/:id', requireAdmin, async (req, res) => {
    try {
        const achievement = await updateAchievement(req.body, req.params.id);
        if (!achievement) {
            return res.status(404).json({ error: 'Achievement not found' });
        }
        res.json(achievement);
    } catch (error) {
        res.status(400).json({ error: 'Failed to update achievement', message: error.message });
    }
});

// DELETE /api/achievements/:id - Delete achievement
router.delete('/:id', requireAdmin, async (req, res) => {
    try {
        const success = await deleteAchievement(req.params.id);
        if (!success) {
            return res.status(404).json({ error: 'Achievement not found' });
        }
        res.json({ message: 'Achievement deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete achievement', message: error.message });
    }
});

module.exports = router;
