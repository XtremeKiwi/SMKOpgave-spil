const { pool } = require('./Database');

async function getProfile(userId) {
    const [rows] = await pool.execute(
        `SELECT u.id, u.email, u.username, u.school,
                COALESCE(SUM(CASE WHEN p.collected = 1 THEN a.points ELSE 0 END), 0) AS score
         FROM users u
         LEFT JOIN user_artwork_progress p ON p.user_id = u.id
         LEFT JOIN artworks a ON a.id = p.artwork_id
         WHERE u.id = ?
         GROUP BY u.id, u.email, u.username, u.school`,
        [userId]
    );
    return rows[0] ? { ...rows[0], score: Number(rows[0].score) } : null;
}

async function getProfileByUsername(username) {
    const [rows] = await pool.execute(
        `SELECT u.id, u.username, u.school,
                COALESCE(SUM(CASE WHEN p.collected = 1 THEN a.points ELSE 0 END), 0) AS score
         FROM users u
         LEFT JOIN user_artwork_progress p ON p.user_id = u.id
         LEFT JOIN artworks a ON a.id = p.artwork_id
         WHERE u.username = ?
         GROUP BY u.id, u.username, u.school`,
        [username]
    );
    return rows[0] ? { ...rows[0], score: Number(rows[0].score) } : null;
}

async function updateProfile(userId, { username, school }) {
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
    return getProfile(userId);
}

module.exports = { getProfile, getProfileByUsername, updateProfile };
