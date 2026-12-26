const express = require('express');
const {
    createTournament,
    getAllTournaments,
    getSchoolStandings,
    getTournamentById,
    updateTournament,
    deleteTournament
} = require('../models/Tournaments');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();

// GET /api/tournaments - Get all tournaments
router.get('/', async (req, res) => {
    try {
        const tournaments = await getAllTournaments();
        res.json(tournaments);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch tournaments', message: error.message });
    }
});

router.get('/standings', async (req, res) => {
    try {
        res.json(await getSchoolStandings());
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch school standings', message: error.message });
    }
});

// GET /api/tournaments/:id - Get tournament by ID
router.get('/:id', async (req, res) => {
    try {
        const tournament = await getTournamentById(req.params.id);
        if (!tournament) {
            return res.status(404).json({ error: 'Tournament not found' });
        }
        res.json(tournament);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch tournament', message: error.message });
    }
});

// POST /api/tournaments - Create new tournament
router.post('/', requireAdmin, async (req, res) => {
    try {
        const tournament = await createTournament(req.body);
        res.status(201).json(tournament);
    } catch (error) {
        res.status(400).json({ error: 'Failed to create tournament', message: error.message });
    }
});

// PUT /api/tournaments/:id - Update tournament
router.put('/:id', requireAdmin, async (req, res) => {
    try {
        const tournament = await updateTournament(req.body, req.params.id);
        if (!tournament) {
            return res.status(404).json({ error: 'Tournament not found' });
        }
        res.json(tournament);
    } catch (error) {
        if (error.message === 'Tournament not found') {
            return res.status(404).json({ error: 'Tournament not found' });
        }
        res.status(500).json({ error: 'Failed to update tournament', message: error.message });
    }
});

// DELETE /api/tournaments/:id - Delete tournament
router.delete('/:id', requireAdmin, async (req, res) => {
    try {
        const success = await deleteTournament(req.params.id);
        if (!success) {
            return res.status(404).json({ error: 'Tournament not found' });
        }
        res.json({ message: 'Tournament deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete tournament', message: error.message });
    }
});

module.exports = router;
