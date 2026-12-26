const express = require('express');
const { getProgress, recordAnswer, importProgress, resetProgress } = require('../models/Progress');
const requireAuth = require('../middleware/requireAuth');

const router = express.Router();

router.use(requireAuth);

router.get('/', async (req, res) => {
    try {
        res.json(await getProgress(req.user.id));
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch progress', message: error.message });
    }
});

router.post('/answer', async (req, res) => {
    try {
        const { artworkId, isCorrect } = req.body;
        res.json(await recordAnswer(req.user.id, artworkId, isCorrect));
    } catch (error) {
        res.status(400).json({ error: 'Failed to record answer', message: error.message });
    }
});

router.post('/import', async (req, res) => {
    try {
        res.json(await importProgress(req.user.id, req.body));
    } catch (error) {
        res.status(400).json({ error: 'Failed to import progress', message: error.message });
    }
});

router.delete('/', async (req, res) => {
    try {
        res.json(await resetProgress(req.user.id));
    } catch (error) {
        res.status(500).json({ error: 'Failed to reset progress', message: error.message });
    }
});

module.exports = router;
