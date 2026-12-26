const express = require('express');
const requireAdmin = require('../middleware/requireAdmin');
const {
    createAdminUser,
    getUsers,
    updateUserProfile,
    deleteUser,
    getPendingAdminRequests,
    reviewAdminRequest
} = require('../models/Admin');

const router = express.Router();
router.use(requireAdmin);

router.get('/users', async (req, res) => {
    try {
        return res.json(await getUsers());
    } catch (error) {
        return res.status(500).json({ error: 'Failed to fetch users', message: error.message });
    }
});

router.post('/users', async (req, res) => {
    try {
        return res.status(201).json(await createAdminUser(req.body));
    } catch (error) {
        return res.status(400).json({ error: 'Failed to create user', message: error.message });
    }
});

router.put('/users/:id', async (req, res) => {
    try {
        const user = await updateUserProfile(req.params.id, req.body);
        if (!user) {
            return res.status(404).json({ error: 'User not found' });
        }
        return res.json(user);
    } catch (error) {
        return res.status(400).json({ error: 'Failed to update user', message: error.message });
    }
});

router.delete('/users/:id', async (req, res) => {
    try {
        const deleted = await deleteUser(req.params.id);
        if (!deleted) {
            return res.status(404).json({ error: 'User not found' });
        }
        return res.json({ message: 'User deleted successfully' });
    } catch (error) {
        const status = error.message === 'Administrator accounts cannot be deleted here' ? 403 : 500;
        return res.status(status).json({ error: 'Failed to delete user', message: error.message });
    }
});

router.get('/access-requests', async (req, res) => {
    try {
        return res.json(await getPendingAdminRequests());
    } catch (error) {
        return res.status(500).json({
            error: 'Failed to fetch admin-access requests',
            message: error.message
        });
    }
});

router.post('/access-requests/:userId/approve', async (req, res) => {
    try {
        return res.json(await reviewAdminRequest(req.params.userId, 'approved'));
    } catch (error) {
        const status = error.message === 'Pending admin-access request not found' ? 404 : 500;
        return res.status(status).json({
            error: 'Failed to approve admin-access request',
            message: error.message
        });
    }
});

router.post('/access-requests/:userId/reject', async (req, res) => {
    try {
        return res.json(await reviewAdminRequest(req.params.userId, 'rejected'));
    } catch (error) {
        const status = error.message === 'Pending admin-access request not found' ? 404 : 500;
        return res.status(status).json({
            error: 'Failed to reject admin-access request',
            message: error.message
        });
    }
});

module.exports = router;
