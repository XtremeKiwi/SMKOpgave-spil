const express = require('express');
const { createEvent, getAllEvents, getEventById, updateEvent, deleteEvent } = require('../models/Events');
const requireAdmin = require('../middleware/requireAdmin');

const router = express.Router();

// GET /api/events - Get all events
router.get('/', async (req, res) => {
    try {
        const events = await getAllEvents();
        res.json(events);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch events', message: error.message });
    }
});

// GET /api/events/:id - Get event by ID
router.get('/:id', async (req, res) => {
    try {
        const event = await getEventById(req.params.id);
        if (!event) {
            return res.status(404).json({ error: 'Event not found' });
        }
        res.json(event);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch event', message: error.message });
    }
});

// POST /api/events - Create new event
router.post('/', requireAdmin, async (req, res) => {
    try {
        const event = await createEvent(req.body);
        res.status(201).json(event);
    } catch (error) {
        res.status(400).json({ error: 'Failed to create event', message: error.message });
    }
});

// PUT /api/events/:id - Update event
router.put('/:id', requireAdmin, async (req, res) => {
    try {
        const event = await updateEvent(req.body, req.params.id);
        if (!event) {
            return res.status(404).json({ error: 'Event not found' });
        }
        res.json(event);
    } catch (error) {
        if (error.message === 'Event not found') {
            return res.status(404).json({ error: 'Event not found' });
        }
        res.status(500).json({ error: 'Failed to update event', message: error.message });
    }
});

// DELETE /api/events/:id - Delete event
router.delete('/:id', requireAdmin, async (req, res) => {
    try {
        const success = await deleteEvent(req.params.id);
        if (!success) {
            return res.status(404).json({ error: 'Event not found' });
        }
        res.json({ message: 'Event deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete event', message: error.message });
    }
});

module.exports = router;
