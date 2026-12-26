const express = require('express');
const requireAuth = require('../middleware/requireAuth');
const { addFriend, getFriends, removeFriend } = require('../models/Friends');

const router = express.Router();
router.use(requireAuth);

router.get('/', async (req, res) => {
    try {
        res.json(await getFriends(req.user.id));
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch friends', message: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const friend = await addFriend(req.user.id, req.body.username);
        res.status(201).json(friend);
    } catch (error) {
        res.status(400).json({ error: 'Failed to add friend', message: error.message });
    }
});

router.delete('/:friendId', async (req, res) => {
    try {
        const removed = await removeFriend(req.user.id, req.params.friendId);
        if (!removed) {
            return res.status(404).json({ error: 'Friend not found or already removed' });
        }
        return res.json({ message: 'Friend removed successfully' });
    } catch (error) {
        return res.status(500).json({ error: 'Failed to remove friend', message: error.message });
    }
});

module.exports = router;
