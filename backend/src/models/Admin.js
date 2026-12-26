const { pool } = require('./Database');
const { createUser } = require('./User');
const AdminAccessRequest = require('./AdminAccessRequest');
const sequelize = require('./sequelize');

async function getUsers() {
    const [rows] = await pool.execute(
        `SELECT id, email, username, school, is_admin, created_at
         FROM users ORDER BY username ASC, email ASC`
    );
    return rows.map((row) => ({ ...row, is_admin: Number(row.is_admin) === 1 }));
}

async function createAdminUser(data) {
    const user = await createUser(data);
    const [rows] = await pool.execute(
        `SELECT id, email, username, school, is_admin, created_at
         FROM users WHERE id = ?`,
        [user.id]
    );
    if (!rows[0]) {
        throw new Error('Created user could not be fetched');
    }
    return { ...rows[0], is_admin: Number(rows[0].is_admin) === 1 };
}

async function updateUserProfile(userId, { username, school }) {
    const normalizedUsername = typeof username === 'string' ? username.trim() : '';
    const normalizedSchool = typeof school === 'string' ? school.trim() : '';
    if (!normalizedUsername || !normalizedSchool) {
        throw new Error('Username and school are required');
    }
    if (normalizedUsername.length > 50 || normalizedSchool.length > 255) {
        throw new Error('Username must be at most 50 characters and school at most 255 characters');
    }

    try {
        const [result] = await pool.execute(
            'UPDATE users SET username = ?, school = ? WHERE id = ?',
            [normalizedUsername, normalizedSchool, userId]
        );
        if (result.affectedRows === 0) {
            return null;
        }
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            throw new Error('Username already in use');
        }
        throw error;
    }

    const [rows] = await pool.execute(
        `SELECT id, email, username, school, is_admin, created_at
         FROM users WHERE id = ?`,
        [userId]
    );
    return rows[0] ? { ...rows[0], is_admin: Number(rows[0].is_admin) === 1 } : null;
}

async function deleteUser(userId) {
    const [rows] = await pool.execute('SELECT is_admin FROM users WHERE id = ?', [userId]);
    if (!rows[0]) {
        return false;
    }
    if (Number(rows[0].is_admin)) {
        throw new Error('Administrator accounts cannot be deleted here');
    }
    const [result] = await pool.execute('DELETE FROM users WHERE id = ?', [userId]);
    return result.affectedRows > 0;
}

async function getPendingAdminRequests() {
    const [rows] = await pool.execute(
        `SELECT r.user_id, r.status, u.email, u.username, u.school
         FROM admin_access_requests r
         JOIN users u ON u.id = r.user_id
         WHERE r.status = 'pending'
         ORDER BY u.username ASC`
    );
    return rows;
}

async function reviewAdminRequest(userId, decision) {
    if (!['approved', 'rejected'].includes(decision)) {
        throw new Error('Invalid request decision');
    }

    const transaction = await sequelize.transaction();
    try {
        const request = await AdminAccessRequest.findByPk(userId, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });
        if (!request || request.status !== 'pending') {
            throw new Error('Pending admin-access request not found');
        }

        if (decision === 'approved') {
            await sequelize.query(
                'UPDATE users SET is_admin = 1 WHERE id = :userId',
                { replacements: { userId }, transaction }
            );
        }
        await request.update({ status: decision }, { transaction });
        await transaction.commit();
        return { userId, status: decision };
    } catch (error) {
        await transaction.rollback();
        throw error;
    }
}

module.exports = {
    createAdminUser,
    getUsers,
    updateUserProfile,
    deleteUser,
    getPendingAdminRequests,
    reviewAdminRequest
};
