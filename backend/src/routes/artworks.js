const express = require('express');
const { getAllArtworks, getArtworkById, createArtwork, updateArtwork, deleteArtwork } = require('../models/Artwork');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();

// GET /api/artworks - Get all artworks
router.get('/', async (req, res) => {
    try {
        const category = req.query.category;
        if (category) {
            const allArtworks = await getAllArtworks();
            const filtered = allArtworks.filter(a => a.category === category);
            return res.json(filtered);
        }
        const artworks = await getAllArtworks();
        res.json(artworks);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch artworks', message: error.message });
    }
});

// GET /api/artworks/:id - Get artwork by ID
router.get('/:id', async (req, res) => {
    try {
        const artwork = await getArtworkById(req.params.id);
        if (!artwork) {
            return res.status(404).json({ error: 'Artwork not found' });
        }
        res.json(artwork);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch artwork', message: error.message });
    }
});

// POST /api/artworks - Create new artwork
router.post('/', requireAdmin, async (req, res) => {
    try {
        const artwork = await createArtwork(req.body);
        res.status(201).json(artwork);
    } catch (error) {
        res.status(400).json({ error: 'Failed to create artwork', message: error.message });
    }
});

// PUT /api/artworks/:id - Update artwork
router.put('/:id', requireAdmin, async (req, res) => {
    try {
        const artwork = await updateArtwork(req.body, req.params.id);
        if (!artwork) {
            return res.status(404).json({ error: 'Artwork not found' });
        }
        res.json(artwork);
    } catch (error) {
        res.status(400).json({ error: 'Failed to update artwork', message: error.message });
    }
});

// DELETE /api/artworks/:id - Delete artwork
router.delete('/:id', requireAdmin, async (req, res) => {
    try {
        const success = await deleteArtwork(req.params.id);
        if (!success) {
            return res.status(404).json({ error: 'Artwork not found' });
        }
        res.json({ message: 'Artwork deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete artwork', message: error.message });
    }
});

module.exports = router;
